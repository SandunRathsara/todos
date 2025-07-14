# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Next.js 15.3.5 todo application using:
- React 19 with TypeScript
- App Router architecture
- Tailwind CSS v4 for styling
- ESLint for code quality
- pnpm as the package manager

## Development Commands

```bash
# Install dependencies
pnpm install

# Start development server (with Turbopack)
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start

# Run linting
pnpm lint
```

## Architecture

### App Router Structure
- `/src/app/` - Main application directory using Next.js App Router
  - `layout.tsx` - Root layout component
  - `page.tsx` - Page components
  - `globals.css` - Global styles with Tailwind directives

### Key Conventions
- TypeScript path alias: `@/*` maps to `./src/*`
- Strict TypeScript configuration enabled
- Using Geist and Geist Mono fonts via next/font

### Styling
- Tailwind CSS v4 with PostCSS configuration
- Global styles in `src/app/globals.css`
- CSS classes follow Tailwind utility-first approach

## Important Notes

1. This is a fresh Next.js installation - the todo functionality needs to be implemented
2. Currently using the latest React 19 and Next.js 15 features
3. No testing framework is configured yet
4. The project uses pnpm (not npm) - ensure all commands use pnpm