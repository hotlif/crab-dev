Roboto is distributed under the SIL Open Font License in OFL.txt. The core file preserves the variable weight axis and hinting. Regenerate it from this directory with fonttools and brotli installed.

```sh
pyftsubset roboto-latin.woff2 --unicodes='U+0020-007E,U+00A0,U+00A5,U+00B7,U+201C-201D,U+2026' --flavor=woff2 --output-file=roboto-core.woff2
```

The remaining Latin characters use the original file. Keep the complementary ranges in docs/site/ui/root.tsx in sync.
