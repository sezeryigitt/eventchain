# Contributing to EventChain

First off, thank you for considering contributing to EventChain! It's people like you that make EventChain such a great tool.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [How Can I Contribute?](#how-can-i-contribute)
  - [Reporting Bugs](#reporting-bugs)
  - [Suggesting Enhancements](#suggesting-enhancements)
  - [Pull Requests](#pull-requests)
- [Development Setup](#development-setup)
- [Coding Standards](#coding-standards)
- [Commit Guidelines](#commit-guidelines)
- [Testing Guidelines](#testing-guidelines)

---

## Code of Conduct

This project and everyone participating in it is governed by our Code of Conduct. By participating, you are expected to uphold this code. Please report unacceptable behavior to sezeryigit.tr@gmail.com.

### Our Standards

**Examples of behavior that contributes to a positive environment:**
- Using welcoming and inclusive language
- Being respectful of differing viewpoints and experiences
- Gracefully accepting constructive criticism
- Focusing on what is best for the community
- Showing empathy towards other community members

**Examples of unacceptable behavior:**
- Trolling, insulting/derogatory comments, and personal or political attacks
- Public or private harassment
- Publishing others' private information without explicit permission
- Other conduct which could reasonably be considered inappropriate

---

## How Can I Contribute?

### Reporting Bugs

Before creating bug reports, please check existing issues to avoid duplicates. When creating a bug report, include as many details as possible:

**Bug Report Template:**
```markdown
**Description:**
A clear and concise description of the bug.

**Steps to Reproduce:**
1. Go to '...'
2. Click on '...'
3. Scroll down to '...'
4. See error

**Expected Behavior:**
What you expected to happen.

**Actual Behavior:**
What actually happened.

**Screenshots:**
If applicable, add screenshots.

**Environment:**
- OS: [e.g., Windows 11, macOS 14]
- Browser: [e.g., Chrome 120, Firefox 121]
- Node.js Version: [e.g., 20.10.0]
- Docker Version: [e.g., 24.0.7]

**Additional Context:**
Any other context about the problem.
```

### Suggesting Enhancements

Enhancement suggestions are tracked as GitHub issues. When creating an enhancement suggestion:

**Enhancement Template:**
```markdown
**Feature Description:**
Clear description of the feature.

**Problem It Solves:**
What problem does this solve?

**Proposed Solution:**
How would you implement this?

**Alternatives Considered:**
What other solutions did you consider?

**Additional Context:**
Mockups, examples, or related issues.
```

### Pull Requests

**Before submitting a PR:**

1. **Check existing PRs** to avoid duplicate work
2. **Create an issue** first to discuss major changes
3. **Fork the repository** and create your branch from `main`
4. **Follow coding standards** outlined below
5. **Write tests** for new features
6. **Update documentation** if needed
7. **Test your changes** thoroughly

**PR Checklist:**

- [ ] Code follows the project's style guidelines
- [ ] Self-review of code completed
- [ ] Comments added for complex code
- [ ] Documentation updated
- [ ] No new warnings generated
- [ ] Tests added/updated and passing
- [ ] Docker build succeeds
- [ ] Commits follow commit guidelines

---

## Development Setup

### Prerequisites

- Node.js v20+
- Docker Desktop
- Git
- MetaMask browser extension

### Setup Steps

1. **Fork and Clone**
   ```bash
   git clone https://github.com/YOUR_USERNAME/eventchain.git
   cd eventchain
   ```

2. **Create Environment Files**
   ```bash
   npm run setup
   ```

3. **Start Development Environment**
   ```bash
   npm run up
   ```

4. **Create a Branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```

### Running Individual Services

```bash
# Frontend only
cd frontend
npm install
npm run dev

# Backend only
cd backend
npm install
npm run dev

# Run tests
npm test
```

---

## Coding Standards

### JavaScript/React

- **ES6+** syntax
- **Functional components** with hooks
- **No unused variables** or imports
- **Meaningful variable names** (camelCase)
- **Constants** in UPPER_SNAKE_CASE
- **Component names** in PascalCase

**Good Example:**
```javascript
// ✅ Good
const calculateTotalPrice = (tickets, quantity) => {
  const PLATFORM_FEE = 0.001;
  return (tickets.price_eth * quantity) + PLATFORM_FEE;
};

export const EventCard = ({ event, onSelect }) => {
  const [isLoading, setIsLoading] = useState(false);
  
  const handleClick = async () => {
    setIsLoading(true);
    await onSelect(event.id);
    setIsLoading(false);
  };

  return (
    <div onClick={handleClick}>
      {/* ... */}
    </div>
  );
};
```

**Bad Example:**
```javascript
// ❌ Bad
const calc = (t, q) => {
  var fee = 0.001; // Use const
  return t.price_eth * q + fee;
};

function eventcard({ e, f }) { // Should be PascalCase
  const [l, setL] = useState(false); // Unclear variable name
  
  const click = async () => { // Not descriptive
    setL(true);
    await f(e.id);
    setL(false);
  };
  
  return <div onClick={click}></div>;
}
```

### File Organization

```
features/
├── feature-name/
│   ├── components/       # React components
│   ├── hooks/            # Custom hooks
│   ├── utils/            # Helper functions
│   ├── services/         # API calls
│   └── index.js          # Public exports
```

### API/Backend

- **RESTful conventions**
- **Proper error handling** with try-catch
- **Input validation** on all endpoints
- **Async/await** instead of callbacks
- **Descriptive route names**

```javascript
// ✅ Good
router.post('/purchases', async (req, res) => {
  try {
    const { ticket_id, buyer_address, quantity } = req.body;
    
    // Validation
    if (!ticket_id || !buyer_address || !quantity) {
      return res.status(400).json({ 
        error: 'Missing required fields' 
      });
    }
    
    const purchase = await createPurchase({ 
      ticket_id, 
      buyer_address, 
      quantity 
    });
    
    res.status(201).json(purchase);
  } catch (error) {
    console.error('Purchase creation failed:', error);
    res.status(500).json({ 
      error: 'Internal server error' 
    });
  }
});
```

---

## Commit Guidelines

We follow the [Conventional Commits](https://www.conventionalcommits.org/) specification.

### Commit Message Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

- **feat**: New feature
- **fix**: Bug fix
- **docs**: Documentation changes
- **style**: Code style changes (formatting, missing semicolons, etc.)
- **refactor**: Code refactoring
- **perf**: Performance improvements
- **test**: Adding or updating tests
- **chore**: Maintenance tasks

### Examples

```bash
# Good commits
git commit -m "feat(tickets): add QR code generation"
git commit -m "fix(wallet): resolve MetaMask connection timeout"
git commit -m "docs(readme): update installation instructions"
git commit -m "refactor(api): simplify purchase endpoint logic"

# Bad commits
git commit -m "updated stuff"
git commit -m "fix bug"
git commit -m "changes"
```

### Detailed Commit Example

```
feat(purchases): add purchase confirmation modal

- Created PurchaseConfirmation component
- Added confetti animation on success
- Integrated Etherscan transaction link
- Updated purchase flow to show modal

Closes #123
```

---

## Testing Guidelines

### Running Tests

```bash
# All tests
npm test

# Frontend tests
cd frontend && npm test

# Backend tests
cd backend && npm test

# With coverage
npm run test:coverage
```

### Writing Tests

**Frontend (Vitest + React Testing Library):**

```javascript
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import EventCard from './EventCard';

describe('EventCard', () => {
  it('renders event information', () => {
    const event = {
      title: 'Test Event',
      date: '2025-12-01',
      venue: 'Test Venue'
    };
    
    render(<EventCard event={event} />);
    
    expect(screen.getByText('Test Event')).toBeInTheDocument();
    expect(screen.getByText('Test Venue')).toBeInTheDocument();
  });

  it('calls onSelect when clicked', () => {
    const onSelect = vi.fn();
    const event = { id: '123', title: 'Test' };
    
    render(<EventCard event={event} onSelect={onSelect} />);
    
    fireEvent.click(screen.getByText('Test'));
    
    expect(onSelect).toHaveBeenCalledWith('123');
  });
});
```

**Backend (Jest):**

```javascript
const request = require('supertest');
const app = require('../app');

describe('POST /api/purchases', () => {
  it('creates a purchase with valid data', async () => {
    const purchaseData = {
      ticket_id: '507f1f77bcf86cd799439011',
      buyer_address: '0x1234...',
      quantity: 2
    };

    const response = await request(app)
      .post('/api/purchases')
      .send(purchaseData)
      .expect(201);

    expect(response.body).toHaveProperty('_id');
    expect(response.body.quantity).toBe(2);
  });

  it('returns 400 for missing fields', async () => {
    const response = await request(app)
      .post('/api/purchases')
      .send({ ticket_id: '123' })
      .expect(400);

    expect(response.body).toHaveProperty('error');
  });
});
```

### Test Coverage Goals

- **Overall**: 70%+
- **Critical paths**: 90%+ (purchases, wallet connection)
- **Utilities**: 80%+
- **UI components**: 60%+

---

## Pull Request Process

1. **Update documentation** for any changed functionality
2. **Add tests** for new features
3. **Ensure CI/CD passes** (when implemented)
4. **Update CHANGELOG.md** with notable changes
5. **Request review** from maintainers
6. **Address feedback** promptly
7. **Squash commits** if requested before merge

### PR Title Format

```
<type>: <short description>

Example:
feat: Add ticket resale marketplace
fix: Resolve wallet connection timeout
docs: Update API documentation
```

### PR Description Template

```markdown
## Description
Brief description of changes.

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Unit tests pass
- [ ] Integration tests pass
- [ ] Manual testing completed

## Screenshots (if applicable)
[Add screenshots here]

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Comments added
- [ ] Documentation updated
- [ ] Tests added/updated
- [ ] No new warnings

## Related Issues
Closes #(issue number)
```

---

## Questions?

Feel free to:
- Open an issue for discussion
- Email: sezeryigit.tr@gmail.com
- Check existing documentation

---

Thank you for contributing to EventChain! 🎉

Your contributions make the decentralized ticketing ecosystem better for everyone.
