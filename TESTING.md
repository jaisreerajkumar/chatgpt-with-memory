# Testing Guide

This document provides comprehensive information about the testing setup and practices for the ChatGPT with Memory project.

## Table of Contents

- [Testing Framework](#testing-framework)
- [Running Tests](#running-tests)
- [Test Structure](#test-structure)
- [Writing Tests](#writing-tests)
- [Test Coverage](#test-coverage)
- [Best Practices](#best-practices)

## Testing Framework

This project uses the following testing tools:

- **Jest**: JavaScript testing framework
- **React Testing Library**: Testing utilities for React components
- **@testing-library/jest-dom**: Custom Jest matchers for DOM assertions
- **@testing-library/user-event**: User interaction simulation

## Running Tests

### Run all tests
```bash
npm test
```

### Run tests in watch mode
```bash
npm run test:watch
```

### Run tests with coverage report
```bash
npm run test:coverage
```

### Run specific test file
```bash
npm test -- src/lib/__tests__/utils.test.ts
```

### Run tests matching a pattern
```bash
npm test -- --testNamePattern="ChatMessage"
```

## Test Structure

Tests are organized using the `__tests__` directory pattern:

```
src/
├── components/
│   └── chat/
│       ├── __tests__/
│       │   ├── ChatMessage.test.tsx
│       │   └── MemoryBadge.test.tsx
│       ├── ChatMessage.tsx
│       └── MemoryBadge.tsx
├── lib/
│   ├── __tests__/
│   │   ├── config.test.ts
│   │   ├── memory-api.test.ts
│   │   └── utils.test.ts
│   ├── config.ts
│   ├── memory-api.ts
│   └── utils.ts
└── types/
    ├── __tests__/
    │   └── index.test.ts
    └── index.ts
```

## Writing Tests

### Testing Utilities

Example from `src/lib/__tests__/utils.test.ts`:

```typescript
import { cn } from '../utils'

describe('utils', () => {
  describe('cn', () => {
    it('should merge class names correctly', () => {
      const result = cn('text-red-500', 'bg-blue-500')
      expect(result).toBe('text-red-500 bg-blue-500')
    })
  })
})
```

### Testing React Components

Example from `src/components/chat/__tests__/ChatMessage.test.tsx`:

```typescript
import { render, screen } from '@testing-library/react'
import { ChatMessage } from '../ChatMessage'

describe('ChatMessage', () => {
  it('should render user message correctly', () => {
    const message = {
      id: 'msg-1',
      role: 'user',
      content: 'Test message',
      timestamp: new Date(),
    }
    
    render(<ChatMessage message={message} />)
    
    expect(screen.getByText('You')).toBeInTheDocument()
    expect(screen.getByText('Test message')).toBeInTheDocument()
  })
})
```

### Testing API Clients

Example from `src/lib/__tests__/memory-api.test.ts`:

```typescript
import axios from 'axios'
import { memoryApi } from '../memory-api'

jest.mock('axios')
const mockedAxios = axios as jest.Mocked<typeof axios>

describe('MemoryApiClient', () => {
  const mockAxiosInstance = {
    post: jest.fn(),
    get: jest.fn(),
  }

  beforeEach(() => {
    jest.clearAllMocks()
    mockedAxios.create.mockReturnValue(mockAxiosInstance as any)
  })

  it('should store memory successfully', async () => {
    const mockResponse = { data: { id: 'memory-123' } }
    mockAxiosInstance.post.mockResolvedValue(mockResponse)

    const result = await memoryApi.storeMemory('user-123', 'Test memory')

    expect(mockAxiosInstance.post).toHaveBeenCalledWith('/memory', {
      user_id: 'user-123',
      text: 'Test memory',
      metadata: {},
    })
    expect(result).toEqual(mockResponse.data)
  })
})
```

### Testing Configuration

Example from `src/lib/__tests__/config.test.ts`:

```typescript
describe('Config utilities', () => {
  beforeEach(() => {
    localStorageMock.clear()
    jest.clearAllMocks()
  })

  it('should save configuration to localStorage', () => {
    const testConfig = {
      mode: 'memof-ai',
      moaApiKey: 'test-key',
      userId: 'user-123',
      isConfigured: true,
    }

    saveConfig(testConfig)

    const stored = loadConfig()
    expect(stored).toEqual(testConfig)
  })
})
```

## Test Coverage

View coverage report after running:
```bash
npm run test:coverage
```

Coverage reports are generated in the `coverage/` directory:
- `coverage/lcov-report/index.html` - HTML coverage report
- `coverage/lcov.info` - LCOV format for CI tools

### Coverage Goals

- **Statements**: > 80%
- **Branches**: > 75%
- **Functions**: > 80%
- **Lines**: > 80%

## Best Practices

### 1. Test Organization

- **Group related tests** using `describe` blocks
- **Use descriptive test names** that explain what is being tested
- **Follow AAA pattern**: Arrange, Act, Assert

```typescript
describe('ComponentName', () => {
  describe('feature or method', () => {
    it('should do something specific', () => {
      // Arrange - Set up test data
      const input = 'test'
      
      // Act - Perform the action
      const result = functionUnderTest(input)
      
      // Assert - Verify the result
      expect(result).toBe('expected')
    })
  })
})
```

### 2. Mock External Dependencies

Always mock external dependencies to isolate unit tests:

```typescript
jest.mock('axios')
jest.mock('next/navigation')
```

### 3. Clean Up After Tests

Use `beforeEach` and `afterEach` to reset state:

```typescript
beforeEach(() => {
  jest.clearAllMocks()
  localStorageMock.clear()
})
```

### 4. Test Edge Cases

Don't just test the happy path:

```typescript
it('should handle empty input', () => {
  expect(cn()).toBe('')
})

it('should handle null values', () => {
  expect(cn('class', null, 'another')).toBe('class another')
})
```

### 5. Use Testing Library Best Practices

- **Query by accessibility roles** when possible
- **Avoid testing implementation details**
- **Test user-visible behavior**

```typescript
// ✅ Good - tests user-visible content
expect(screen.getByText('Submit')).toBeInTheDocument()

// ❌ Bad - tests implementation details
expect(component.state.isSubmitting).toBe(false)
```

### 6. Async Testing

Use async/await for asynchronous tests:

```typescript
it('should fetch data successfully', async () => {
  const promise = fetchData()
  
  await expect(promise).resolves.toEqual(expectedData)
})
```

### 7. Snapshot Testing

Use snapshots sparingly for complex UI:

```typescript
it('should match snapshot', () => {
  const { container } = render(<Component />)
  expect(container).toMatchSnapshot()
})
```

## Common Test Patterns

### Testing localStorage

```typescript
const localStorageMock = (() => {
  let store: Record<string, string> = {}
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => { store[key] = value },
    removeItem: (key: string) => { delete store[key] },
    clear: () => { store = {} },
  }
})()

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
})
```

### Testing React Hooks

```typescript
import { renderHook, act } from '@testing-library/react'

it('should update state', () => {
  const { result } = renderHook(() => useCustomHook())
  
  act(() => {
    result.current.updateValue('new value')
  })
  
  expect(result.current.value).toBe('new value')
})
```

### Testing User Interactions

```typescript
import userEvent from '@testing-library/user-event'

it('should handle button click', async () => {
  const user = userEvent.setup()
  const handleClick = jest.fn()
  
  render(<Button onClick={handleClick}>Click me</Button>)
  
  await user.click(screen.getByText('Click me'))
  
  expect(handleClick).toHaveBeenCalledTimes(1)
})
```

## Continuous Integration

Tests are automatically run in CI/CD pipelines. To ensure CI compatibility:

1. **All tests must pass** before merging
2. **Maintain coverage thresholds**
3. **No console errors or warnings**
4. **Tests should be deterministic** (no random failures)

## Troubleshooting

### Tests are slow
- Use `test.concurrent` for independent tests
- Mock heavy dependencies
- Consider splitting large test files

### Tests are flaky
- Avoid time-dependent tests
- Use `waitFor` for async operations
- Ensure proper cleanup in `afterEach`

### Coverage gaps
- Check uncovered lines with `npm run test:coverage`
- Add tests for edge cases
- Test error handling paths

## Additional Resources

- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
- [Testing Best Practices](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)
