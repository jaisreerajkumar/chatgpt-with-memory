# Contributing to ChatGPT with Memory

First off, thank you for considering contributing to ChatGPT with Memory! It's people like you that make this project such a great tool.

## Code of Conduct

This project and everyone participating in it is governed by our commitment to providing a welcoming and inspiring community for all. Please be respectful and constructive in your interactions.

## How Can I Contribute?

### Reporting Bugs

Before creating bug reports, please check the existing issues to avoid duplicates. When you create a bug report, include as many details as possible:

* **Use a clear and descriptive title**
* **Describe the exact steps to reproduce the problem**
* **Provide specific examples to demonstrate the steps**
* **Describe the behavior you observed after following the steps**
* **Explain which behavior you expected to see instead and why**
* **Include screenshots and animated GIFs if possible**
* **Include your environment details** (OS, Node.js version, etc.)

### Suggesting Enhancements

Enhancement suggestions are tracked as GitHub issues. When creating an enhancement suggestion, include:

* **Use a clear and descriptive title**
* **Provide a step-by-step description of the suggested enhancement**
* **Provide specific examples to demonstrate the steps**
* **Describe the current behavior and explain which behavior you expected to see instead**
* **Explain why this enhancement would be useful**

### Pull Requests

* Fill in the required template
* Follow the TypeScript/React style guide
* Include screenshots and animated GIFs in your pull request whenever possible
* End all files with a newline
* Avoid platform-dependent code

## Development Setup

1. **Fork and clone the repository**
   ```bash
   git clone https://github.com/your-username/chatgpt-with-memory.git
   cd chatgpt-with-memory
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   # Add your API keys
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

## Project Structure

```
src/
├── app/              # Next.js 15 app directory
│   ├── api/         # API routes
│   └── page.tsx     # Main application page
├── components/       # React components
│   ├── chat/        # Chat-related components
│   └── ui/          # shadcn/ui components
├── lib/             # Utility functions and configurations
│   ├── db.ts        # SQLite database layer
│   ├── memory-api.ts # Memory API client
│   └── store.ts     # Zustand state management
└── types/           # TypeScript type definitions
```

## Coding Guidelines

### TypeScript

* Use TypeScript for all new files
* Define proper types and interfaces
* Avoid using `any` type when possible
* Use meaningful variable and function names

### React

* Use functional components with hooks
* Follow React best practices and patterns
* Keep components small and focused
* Use proper prop typing with TypeScript

### Styling

* Use Tailwind CSS for styling
* Follow the existing design system
* Ensure responsive design for all screen sizes
* Use shadcn/ui components when applicable

### Git Commit Messages

* Use the present tense ("Add feature" not "Added feature")
* Use the imperative mood ("Move cursor to..." not "Moves cursor to...")
* Limit the first line to 72 characters or less
* Reference issues and pull requests liberally after the first line

Example:
```
Add memory persistence feature

- Implement SQLite storage for conversations
- Add memory retrieval API integration
- Update UI to display memory badges

Closes #123
```

## Testing

* Write tests for new features
* Ensure all tests pass before submitting a PR
* Maintain or improve code coverage

```bash
npm run test
```

## Building

Before submitting a PR, ensure the project builds successfully:

```bash
npm run build
```

## Documentation

* Update the README.md if you change functionality
* Comment your code where necessary
* Update type definitions when modifying interfaces

## Questions?

Feel free to open an issue with your question or reach out to the maintainers.

## Recognition

Contributors will be recognized in the project README and release notes.

---

Thank you for contributing! 🎉
