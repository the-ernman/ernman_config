---
name: pr-creation
description: Pull request creation skill for formatting and structuring pull requests.
---

# PR Creation

Provide structured and well-formatted pull requests for code changes.

## Goals

1. Clear and Descriptive Titles
2. Concise Body
3. Properly Structured Changes
4. Manageable Sizes
5. Consistent and Standardized Format

## Clear and Descriptive Titles

- Titles should be concise yet descriptive, clearly summarizing the purpose of the pull request.
- Avoid vague titles like "Fixes" or "Update" and instead use specific descriptions such as "Add input validation for user upload function".

## Concise Body

- The body of the pull request should adhere to the repos PULL_REQUEST_TEMPLATE if available.
- The body should never include file/line references, it should be vague and let the reviewer understand the changes conceptually rather than through specific code locations.

## Properly Structured Changes

- Avoid mixing unrelated changes in a single pull request to facilitate easier review and understanding.
- Use descriptive commit messages that summarize the intent and scope of each change.
- Include tests or documentation updates as necessary to support the changes made.

## Manageable Sizes

- Pull requests should be at max 2,000 lines or if noted in the repository details, follow the specified guidelines for manageable sizes.
- If a pull request exceeds the recommended size it should be considered to break it down into smaller, more manageable pull requests and utilize the STACK feature within github.
- Reviewers should be able to easily understand and review the changes without being overwhelmed by the size of the pull request.

## Consistent and Standardized Format

- Body's should be comprised of short sentences highlighting the key changes and their impact.
- Paragraphs should rarely ever be utilized, the code should speak for itself
- PRs are not documentation, if the PR is explaining the code that should be done in code comments or separate documentation instead.
- Maintain a consistent style for commit messages, headings, and bullet points to improve readability and comprehension for reviewers.
- Title should include a brief summary the main purpose or change introduced by the pull request.

## Examples

### Bad

Title: Add User to Database Functionality with Validation, Tests and Documentation

```markdown

## Summary

Added a new feature for adding a user to the database. This is done through interaction to the Postgres database by taking the user request, parsing it, validating the input, checking database connection, checking for existing users, and finally inserting the new user into the database.

## Specifics

1. Added `addUser` function in `database.js` to handle user insertion into the Postgres database.
2. Added `parseUserRequest` function to handle parsing and validation of user input before database insertion.
3. Added `checkDatabaseConnection` function to ensure the database is reachable before attempting any operations.
4. Added `checkExistingUser` function to verify if a user already exists in the database before insertion.
5. Updated relevant tests to cover the new functions and ensure proper functionality.
6. Added Documentation for the new functions to `docs/database.md` to explain their purpose, usage, and any relevant details for developers.

## Testing

1. Added test suite for `addUser`, `parseUserRequest`, `checkDatabaseConnection`, and `checkExistingUser` functions to ensure proper functionality and coverage.
2. Verified that the test suite covers edge cases such as invalid user input, database connection failures, and attempts to add existing users.
3. Ensured that all tests pass successfully and that the new functionality integrates correctly with existing code.
4. Conducted manual testing to verify the end-to-end functionality of adding a user to the database, ensuring that all steps from request parsing to database insertion work as expected.
5. Reviewed the test coverage to ensure that all new functions and edge cases are adequately tested, and updated tests as necessary to maintain comprehensive coverage.

## Related Ticket(s)

1. [EXAMPLE-123](https://example.com/example-123)

## Checklist

- [x] Formatting/Linting/Type-Checking/Testing
- [x] Documentation Updated
- [x] Tests Added
```

### Good

Title: Add User to Database

```markdown
## Summary

Added functionality to add a user to the database.

## Specifics

1. Implemented method to add a user to the database.
2. Added input parsing and validation.
3. Added database connection and existing user checks.
4. Added tests for new functions.
5. Added documentation for the new functions.

## Testing

1. New and existing tests all pass successfully.

## Related Ticket(s)

1. [EXAMPLE-123](https://example.com/example-123)

## Checklist

- [x] Formatting/Linting/Type-Checking/Testing
- [x] Documentation Updated
- [x] Tests Added
```

## Reminder

- A PRs purpose is to review code changes, discuss improvements, and ensure quality before merging into the main branch.
  - A PRs purpose is not to write a detailed BOOK on every single change or implementation detail.
- A PRs body is meant to give a concise overview of the changes to the reviewer
  - Documentation should be the single source of truth on implementation details and usage of the code.
