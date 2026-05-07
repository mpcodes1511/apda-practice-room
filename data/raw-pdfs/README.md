# Raw PDFs

Drop source PDFs here (case archives, judge guides, anything you want ingested). Then run:

```bash
npm run ingest
```

The script in `scripts/pdf-to-md.ts` extracts text and emits a structured Markdown file into `../cases/`. Review and edit the output before relying on it — PDF extraction is imperfect.

A "How to Judge APDA" PDF (or similar) will be extracted to `../judging.md` if its filename contains `judg`.
