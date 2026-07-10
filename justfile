# List all available commands
[default]
list:
    @just --list

# Installs project dependencies
install:
    pnpm install

# Starts the local Astro development server
dev:
    pnpm dev

# Builds the project for production
build:
    pnpm build

# Previews the production build locally
preview:
    pnpm preview

# Runs the production build in a local Cloudflare Worker environment
wrangler-dev: build
    pnpm wrangler dev

# Deploys the project to Cloudflare Workers
deploy: build
    pnpm wrangler deploy

# Run lint checks
lint:
    pnpm lint

# Format code automatically
format:
    pnpm format

# Regenerate Cloudflare Worker binding types
cf-typegen:
    pnpm cf-typegen

# Run type check
check:
    pnpm exec astro check

# Check that all i18n locales have the same set of keys
check-i18n:
    pnpm check-i18n

# Run lint, format, type check, and i18n parity
validate: lint format check check-i18n

# Clean up build artifacts and cache
clean:
    rm -rf .astro .wrangler dist node_modules
