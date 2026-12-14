# Review policy and local findings

For each change, a reviewer checks project ownership, learning versus shipped status, approved evidence, adversarial refusals, accessibility, mobile navigation, print and the deployed asset paths. Verify that the browser receives no credentials or held claims. Run the automated suite before requesting release. Keep model calls out of routine tests.

## December 12

A separate agent reviewed the local changes and reported these issues before release.

- A root-relative build would lose assets under the existing Pages path. A configurable base now supports the subdirectory. A local server reproduced the path and returned the homepage and a grounded Ramp answer.
- The matcher missed the Depth Method and let “today” override Roblox. Both now lead to evidence from the studio entry. The mobile menu now puts keyboard focus on the first link. Browser regressions cover these paths.
- Experience aliases depended on array position. They now use role IDs. The field SMS link leads to experience. The social image uses the build URL and still needs a live check after deployment.

This is a local review record. No remote PR, owner release decision or public launch is recorded here.

## December 14 release review

The owner requested a rear-view illustration and authorized publication, the browser chatbot and submission. A separate reviewer inspected the source changes against main.

- High deployment risk. The test build targets the root. Rebuilt with the project prefix for Pages and verified the generated CSS, JavaScript, font paths and social image.
- Medium content issue. The chatbot described the redesign as a local preview. Changed the website profile entry to reflect Astro and the Pages deployment.
- The approved slice matched the public profile. The review found no private paths, provider credentials or held-claim markers in the generated profile and homepage. The hosted and spoken routes are outside this deployment.

The independent reviewer rechecked the final wind, pause behavior, mobile proportions and test results in PR 8. No release blocker remained for the owner-selected browser version. The public checks are in CHECKS.md.

## Glass production scope follow-up

The owner clarified that the agent tracing pipeline and success metrics went into production company-wide. Self-Improving Skills used those signals in a prototype. The owner authorized this public update while keeping the submitted source tag unchanged. Independent review found no release blocker and identified a test that could match text in the hidden trace. The session checks now assert against the visible trace.
