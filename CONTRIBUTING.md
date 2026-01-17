# Contributing to Concept Art Trainer

Thank you for your interest in contributing! This document provides guidelines for contributing to the project.

## Getting Started

1. **Fork the repository** and clone it locally
2. **Install dependencies**: `npm install`
3. **Set up your environment**: Copy `.env.example` to `.env`
4. **Start development server**: `npm run dev`

## Development Workflow

### Code Style

- We use **TypeScript** for type safety
- **Prettier** for code formatting (runs on save if using VS Code)
- **ESLint** for linting

Run these commands before committing:

```bash
npm run format       # Format code with Prettier
npm run lint:fix     # Fix ESLint issues
npm run typecheck    # Check TypeScript types
npm run test:run     # Run tests
```

### Commit Messages

Use clear, descriptive commit messages:

- `feat: add new breakdown category`
- `fix: resolve API timeout issue`
- `docs: update README with Docker instructions`
- `refactor: simplify Generator component`
- `test: add tests for History component`

### Branch Naming

- `feature/description` - New features
- `fix/description` - Bug fixes
- `docs/description` - Documentation updates
- `refactor/description` - Code refactoring

## Pull Request Process

1. **Create a feature branch** from `main`
2. **Make your changes** with clear commits
3. **Write/update tests** for your changes
4. **Ensure all checks pass**:
   ```bash
   npm run lint
   npm run typecheck
   npm run test:run
   npm run build
   ```
5. **Open a Pull Request** with a clear description

### PR Checklist

- [ ] Code follows project style guidelines
- [ ] Tests added/updated for changes
- [ ] All tests passing
- [ ] TypeScript compiles without errors
- [ ] Documentation updated if needed

## Project Structure

```
src/
├── api/          # API layer (providers, LLM calls)
├── components/   # React components
│   ├── ui/       # Reusable UI components
│   ├── panels/   # Modal panels
│   └── views/    # Full-page views
├── data/         # Static data and constants
├── hooks/        # Custom React hooks
├── types/        # TypeScript type definitions
└── utils/        # Utility functions
```

## Testing

- Each component should have a corresponding `.test.tsx` file
- Use React Testing Library for component tests
- Aim for meaningful tests, not just coverage

```bash
npm test              # Watch mode
npm run test:run      # Single run
npm run test:coverage # With coverage report
```

## Questions?

Feel free to open an issue for any questions or concerns!
