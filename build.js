const esbuild = require('esbuild');
const fs = require('fs');
const path = require('path');

const isWatch = process.argv.includes('--watch');

/**
 * Custom esbuild plugin to bundle UI script and stylesheet directly into ui.html
 */
const htmlBundlePlugin = {
  name: 'html-bundle-plugin',
  setup(build) {
    build.onEnd(async (result) => {
      if (result.errors && result.errors.length > 0) {
        console.error('[UI Build] Failed with errors:', result.errors);
        return;
      }

      let js = '';
      let css = '';

      for (const file of result.outputFiles || []) {
        if (file.path.endsWith('.js')) {
          js = file.text;
        } else if (file.path.endsWith('.css')) {
          css = file.text;
        }
      }

      const templatePath = path.resolve(__dirname, 'src-ui/index.html');
      let template = '';
      if (fs.existsSync(templatePath)) {
        template = await fs.promises.readFile(templatePath, 'utf8');
      } else {
        template = `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <!-- STYLES -->
  </head>
  <body>
    <div id="root"></div>
    <!-- SCRIPTS -->
  </body>
</html>`;
      }

      const styleTag = css ? `<style>\n${css}\n</style>` : '';
      const scriptTag = js ? `<script>\n${js}\n</script>` : '';

      const outputHtml = template
        .replace('<!-- STYLES -->', styleTag)
        .replace('<!-- SCRIPTS -->', scriptTag);

      const targetPath = path.resolve(__dirname, 'ui.html');
      await fs.promises.writeFile(targetPath, outputHtml, 'utf8');
      console.log(`[UI Build] Successfully generated ui.html (${(Buffer.byteLength(outputHtml) / 1024).toFixed(1)} KB)`);
    });
  },
};

/**
 * Loads key-value pairs from .env if present
 */
function loadEnv() {
  const envPath = path.resolve(__dirname, '.env');
  const envVars = {};
  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, 'utf8');
    for (const line of content.split('\n')) {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#')) {
        const idx = trimmed.indexOf('=');
        if (idx > 0) {
          const key = trimmed.slice(0, idx).trim();
          const val = trimmed.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
          envVars[key] = val;
        }
      }
    }
  }
  return envVars;
}

async function build() {
  try {
    const env = loadEnv();
    const envDefines = {
      'process.env.OPENROUTER_API_KEY': JSON.stringify(
        process.env.OPENROUTER_API_KEY || env.OPENROUTER_API_KEY || ''
      ),
    };

    // 1. Build Figma Plugin sandbox backend (code.ts -> code.js)
    const pluginContext = await esbuild.context({
      entryPoints: ['src/plugin/index.ts'],
      bundle: true,
      outfile: 'code.js',
      target: 'es2020',
      format: 'iife',
      sourcemap: isWatch ? 'inline' : false,
      minify: !isWatch,
      logLevel: 'info',
      define: envDefines,
    });

    // 2. Build React UI (src-ui/index.tsx -> ui.html)
    const uiContext = await esbuild.context({
      entryPoints: ['src-ui/index.tsx'],
      bundle: true,
      outdir: 'dist',
      write: false,
      target: 'es2020',
      sourcemap: isWatch ? 'inline' : false,
      minify: !isWatch,
      define: envDefines,
      loader: {
        '.svg': 'dataurl',
        '.png': 'dataurl',
        '.jpg': 'dataurl',
        '.woff2': 'dataurl',
      },
      plugins: [htmlBundlePlugin],
      logLevel: 'info',
    });

    if (isWatch) {
      console.log('[FrameFlow] Watching for changes in src and src-ui...');
      await pluginContext.watch();
      await uiContext.watch();
    } else {
      await pluginContext.rebuild();
      await uiContext.rebuild();
      await pluginContext.dispose();
      await uiContext.dispose();
      console.log('[FrameFlow] Build completed successfully.');
    }
  } catch (err) {
    console.error('[FrameFlow] Build failed:', err);
    process.exit(1);
  }
}

build();
