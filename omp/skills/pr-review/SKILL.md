---
name: pr-review
description: Pull request review skill for formatting comments/reviews in pull requests.
---

# PR Review

Provide structured and well-formatted comments and reviews for pull requests.

## Goals

1. Understand Context
2. Be clear, Specific and Actionable
3. Respectful and Collaborative Tone
4. Consistent and Structured

## Understand Context

- Consider additional relevant skills
  - Review related skills or instruction files for relevant context and guidance with review, styling, and best practices
- Understand the relevant Codebase
  - Review changeset and deeply understand changes
  - Identify related files (both source and documentation) that are impacted by these changes
  - Understand the broader context of the project, including architecture, dependencies, and coding standards
- Review the pull request information
  - The pull request body, including the description, linked ticket/issues, and any relevant discussion
  - If ticket is available, review the ticket/issue for additional context including comments
- Do not make assumptions
  - Avoid assuming the intent behind code changes without explicit context
  - Seek clarification if necessary before making review comments

## Be Clear, Specific and Actionable

- Clearly establish the impact of comment
  - Blocker, Suggestion, NIT, Question, Improvement, NICE
- Briefly explain the why
  - Provide clear reasoning for your comment
- Suggest actionable steps
  - Offer concrete suggestions for improvement or next steps
- Be concise and focused
  - Avoid lengthy explanations and stay on topic

## Respectful and Collaborative Tone

- Objective language
  - Refer to the code, not the individual
    - i.e "This function may not handle this edge case correctly" not "You did not handle this edge case correctly"
- Invite discussions rather than dictating by asking questions
  - Phrasing feedback as open questions like "What do you think about extracting this into a separate function?" rather than "You should extract this into a separate function"

## Consistent and Structured

- Utilize the `gh`, `Github MCP` or other relevant tools to interact with github
- ALWAYS prefer to utilize a review rather than individual comments
- Comments should rarely ever be more than 2 short sentences. Keep them concise and to the point.
- ALWAYS prefer to use INLINE comments rather than a string of general comments
  - You should never in a comment directly reference the line(s) of code you are comment on; these should be made clear by using inline comments on the relevant lines
- Keep comments simple
  - We are providing feedback on the code, not going into deep explanations of the implementation and errors/issues we have discovered a simple outline is sufficient
  - Avoiding unnecessary complexity in comments; keep them straightforward and easy to understand
- Label comments appropriately
  - Use labels like `Blocker`, `Suggestion`, `NIT`, `Question`, `Improvement`, `NICE` to categorize the type of feedback
  - Ensure labels are consistent and accurately reflect the nature of the comment
- On submitting a review
  - NEVER submit with `Require Changes` or `Approval` these are to be handled by a human maintainer
  - ONLY submit with `Comment` to provide feedback without making a final decision
  - Always provide a tiny brief summary of feedback that includes a thank you, praise and what kind of comments were left (no specific details here)

## Examples

### Bad

```markdown
<NON_INLINE_COMMENT> Blocker: The `uploadUser` function in `example.py:150-172` does not handle the edge case of uploading a null user because it lacks proper null checks for the input parameter this would allow null values to be processed incorrectly and cause runtime errors.
<NON_INLINE_COMMENT> Suggestion: Within `uploadUser` in `example.py:150-172` consider adding checks for null or undefined values by validating the input parameter at the beginning of the function with early exit clauses.
<NON_INLINE_COMMENT> NIT: The variable `x` defined in `uploadUser` in `example.py:150-172` could have a more descriptive name to improve code readability. Use something like `user_input` instead.
<NON_INLINE_COMMENT> Question: Within `uploadUser` in `example.py:150-172`, how should the function behave if the input is empty? Should it return a default value or throw an error?
<NON_INLINE_COMMENT> Improvement: Within `uploadUser` in `example.py:150-172`, you could refactor this loop to improve readability, perhaps by using array methods like `map` or `filter`.
<NON_INLINE_COMMENT> NICE: The function `checkUser` on `example.py:200-220` catches all edge cases and uses correct validation for the input parameters.
<FINAL_REVIEW_COMMENT> This needs changes before being approved.
```

### Good

```markdown
<INLINE_COMMENT> Blocker: What do you think of adding a null check for the input parameter to handle edge cases?
<INLINE_COMMENT> Suggestion: Consider adding input validation at the beginning of the function to handle null or undefined values gracefully.
<INLINE_COMMENT> NIT: The variable naming could be more descriptive, e.g., `userInput` instead of `x`.
<INLINE_COMMENT> Question: How should the function behave if the input is empty? Should it return a default value or throw an error?
<INLINE_COMMENT> Improvement: Refactor this loop to improve readability, perhaps by using array methods like `map` or `filter`.
<INLINE_COMMENT> NICE: This function elegantly catches all edge cases and uses correct validation for the input parameters.
<FINAL_REVIEW_COMMENT> Thank you for your work here, overall changes look good I left some comments for consideration.
```
