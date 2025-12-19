# Client

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 20.1.3.

## Features

### 🔍 Global Search System
A comprehensive micro-level search system with:
- **Fuzzy Search**: Typo-tolerant search powered by Fuse.js
- **Context-Aware Results**: Shows matched text with surrounding context
- **Persistent Index**: LocalStorage caching for fast performance
- **22+ Indexed Items**: Covers all pages, sections, and content
- **Weighted Ranking**: Smart relevance scoring

📖 See [SEARCH_SYSTEM.md](./SEARCH_SYSTEM.md) for detailed documentation.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Testing

### Unit Tests

Execute unit tests with [Karma](https://karma-runner.github.io) and [Jasmine](https://jasmine.github.io):

```bash
ng test
```

**Test Output & Coverage:**
- **Browser Results**: Opens Chrome with live test results and coverage reports
- **Console Output**: Detailed test execution logs with pass/fail status
- **Coverage Reports**: Generated in `coverage/` directory with HTML reports
- **Watch Mode**: Automatically reruns tests on file changes

**Test Structure:**
- **25+ Test Suites**: Comprehensive coverage across components, services, and guards
- **Component Tests**: UI behavior, input/output validation, lifecycle testing
- **Service Tests**: Business logic, API interactions, data transformations
- **Guard Tests**: Route protection and authentication flows
- **Integration Tests**: Component-service interactions and data flow

**Key Test Areas:**
- 🔍 **Search System**: Fuzzy search, indexing, and result ranking
- 🔐 **Authentication**: Login flows, JWT handling, and route guards
- 📱 **Components**: UI rendering, user interactions, and responsive behavior
- 🌐 **Services**: API calls, data caching, and error handling
- 📊 **Content Management**: Blog posts, projects, and dynamic content

### End-to-End Tests

For e2e testing with Cypress:

```bash
ng e2e
```

**E2E Test Uses:**
- **User Journey Testing**: Complete workflows from login to content interaction
- **Cross-Browser Validation**: Ensures compatibility across different browsers
- **Performance Testing**: Page load times and interaction responsiveness
- **Accessibility Testing**: Screen reader compatibility and keyboard navigation
- **Search Functionality**: End-to-end search behavior and result accuracy

### Test Configuration

**Karma Configuration:**
- **Test Runner**: Karma with Chrome launcher
- **Framework**: Jasmine for test structure and assertions
- **Coverage**: Istanbul for code coverage reporting
- **File Watching**: Automatic test execution on file changes

**Test Commands:**
```bash
# Run tests once
ng test --watch=false

# Run with coverage
ng test --code-coverage

# Run specific test file
ng test --include="**/search.service.spec.ts"
```

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
