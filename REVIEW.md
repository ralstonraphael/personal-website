# Review policy and local findings

For each change, a reviewer checks project ownership, learning versus shipped status, approved evidence, adversarial refusals, accessibility, mobile navigation, print and the deployed asset paths. Verify that the browser receives no credentials or held claims. Run the automated suite before requesting release. Keep model calls out of routine tests.

## December 12

A separate agent reviewed the local changes and reported these issues before release.

- A root-relative build would lose assets under the existing Pages path. A configurable base now supports the subdirectory. A local server reproduced the path and returned the homepage and a grounded Ramp answer.
- The matcher missed the Depth Method and let “today” override Roblox. Both now lead to evidence from the studio entry. The mobile menu now puts keyboard focus on the first link. Browser regressions cover these paths.
- Experience aliases depended on array position. They now use role IDs. The field SMS link leads to experience. The social image uses the build URL and still needs a live check after deployment.

This is a local review record. No remote PR, owner release decision or public launch is recorded here.
