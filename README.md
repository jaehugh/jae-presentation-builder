# Presentation Builder

A private-by-default presentation planning and export tool for the Jae Hugh AI Lab. Turn structured notes into an editable slide sequence, revise every slide, then export PPTX, Markdown, or JSON.

- Production: https://presentations.johnhughesai.com
- Health: https://presentations.johnhughesai.com/health
- Capabilities: https://presentations.johnhughesai.com/api/capabilities
- API: `POST /api/outline` with title, audience, goal, notes, and deck length.

## v1 boundary

This release deliberately avoids public model calls, accounts, storage, URL fetching, and arbitrary template uploads. Planning and PPTX generation run in the browser. The stateless API exposes only deterministic outline assembly.

## Attribution

Workflow direction informed by Presenton (Apache-2.0). Editable PPTX export uses PptxGenJS (MIT). See [NOTICE.md](NOTICE.md).
