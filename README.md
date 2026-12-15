![Snippet Studio](docs/cover.svg)

# Snippet Studio

[Open Snippet Studio](https://ahhcilshh.github.io/snippet-studio/) · [Report a bug](https://github.com/AhhcilShh/snippet-studio/issues)

Turn a few lines of code into a high-resolution PNG for a tutorial, presentation or team chat. The editor, renderer and export all run in the browser. No account, build step or external scripts are needed.

## Make an image

1. Click **Edit code** and replace the example with your own snippet. Enter a file name such as `welcome.py` to select a language automatically, or pick one from the menu.
2. Choose one of seven color gradients or a transparent background. Switch between light and dark code, toggle the window header and line numbers, then adjust the margins, font size and canvas width.
3. Select **1×**, **2×** or **3×**. The dimensions above the preview show the actual output size. Click **Copy image** to paste into a document or **Export PNG** to save the file. The reset button keeps your code and resets only the design.

Syntax colors cover JavaScript, TypeScript, Python, JSON, HTML, CSS, SQL and Shell. Plain text works for other languages and short notes. The lightweight highlighter uses single-line token patterns and can misinterpret nested syntax, multiline strings or comments. It does not validate or run your code.

## Run locally

Install Node.js 20 or newer, then run the following commands.

```sh
git clone https://github.com/AhhcilShh/snippet-studio.git
cd snippet-studio
npm start
```

Open [the local server](http://127.0.0.1:4173/). For static hosting, serve `index.html`, `favicon.svg` and `src/` over HTTP or HTTPS.

## Tests

```sh
npm test
```

The unit suite covers syntax detection, literal input, wrapping, file naming and limits. To run the optional browser suite while the local server is running, use another terminal.

```sh
npm install --no-save --package-lock=false playwright@1.58.0
npx playwright install chromium
npm run test:browser
```

The browser test exercises the editor, preview, exported PNG dimensions, transparency, clipboard handling and mobile layout. Set `TEST_URL` to test another deployment.

## Privacy and limits

- Code is processed in memory. The app has no cloud storage, analytics or automatic draft saving. Keep your own source file and review text for secrets before sharing a PNG.
- Clipboard writing depends on browser permissions and a secure context such as HTTPS or localhost. Export PNG works independently.
- Tabs become two spaces in the preview. Long lines wrap, with numbering only on the first visual row. Text layout, fonts and emoji can differ by device.
- Exports support up to 12,000 UTF-16 code units, 240 rendered rows, 8,192 pixels in height and 16 megapixels total. Reduce the scale or shorten your selection when a limit is exceeded.

## Panduan singkat

Klik **Edit code**, tempel potongan kode, lalu isi nama berkas beserta ekstensinya. Pilih latar, warna jendela, ukuran huruf dan skala. Gunakan **Copy image** untuk menempelkan gambar ke dokumen atau **Export PNG** untuk menyimpan hasilnya. Simpan kode asli sebelum menutup tab karena aplikasi tidak menyimpan draf.

## Author and license

Built by [AhhcilShh](https://github.com/AhhcilShh). Released under the [MIT License](LICENSE).

## More from [AhhcilShh](https://github.com/AhhcilShh)

[Chroma Deck](https://github.com/AhhcilShh/chroma-deck) · [Overlap Clock](https://github.com/AhhcilShh/overlap-clock) · [Athena Workbench](https://github.com/AhhcilShh/athena-workbench)
