# FormatLab

FormatLab is a Next.js developer toolkit for formatting, validating, minifying, and comparing code.

## Features

- Format JSON, XML, and other supported code
- Validate code
- Minify code
- Compare two versions of code
- Review formatting history
- Responsive interface for desktop and mobile

## Requirements

- Node.js 20.9 or later
- pnpm

## Getting Started

Open the repository folder in PowerShell:

```powershell
cd path\to\code-developer-toolkit
```

Install dependencies:

```powershell
corepack enable
pnpm install
```

Start the development server:

```powershell
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

```text
pnpm dev      Start the development server
pnpm build    Create a production build
pnpm start    Start the production server
pnpm lint     Run ESLint
```

## Production Run

```powershell
pnpm build
pnpm start
```

## Project Structure

```text
app/                 Next.js pages and global styles
components/          Reusable UI and editor workspace
lib/                 Formatting and utility logic
public/               Static assets and app icon
```

## App Icon

The FormatLab app icon is located at `public/icon.svg` and is configured in `app/layout.tsx`.
