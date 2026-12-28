import { composeSyncpackConfig } from "@sgt-build/syncpack-config";

export default composeSyncpackConfig({
  packageManager: "bun",
  exactLocalAll: true,
  // Consumers use the published peer ranges. The demos and tests use exact catalog versions.
  versionGroups: [{ dependencies: ["@astrojs/starlight"], dependencyTypes: ["peer"], pinVersion: ">=0.43.0" }],
});
