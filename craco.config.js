const MiniCssExtractPlugin = require("mini-css-extract-plugin");
const FileManagerPlugin = require("filemanager-webpack-plugin");
const path = require("path");
const { getLoader, loaderByName } = require("@craco/craco");

const packages = [
  path.join(__dirname, "./rectify-ai-comp/RectifyAIChatSuggestion/"),
  path.join(__dirname, "./rectify-ai-comp/RectifyAINativeAI/"),
  path.join(__dirname, "./rectify-ai-comp/RectifyAISettings/"),
  path.join(__dirname, "./rectify-ai-comp/rectify-ai-utilities/"),
  path.join(__dirname, "./rectify-ai-comp/RectifyAIRag"),
  path.join(__dirname, "./rectify-ai-comp/api"),
];

// Adds a manifest file to the build according to the current context,
// and deletes files from the build that are not needed in the current context
const getFileManagerPlugin = () => {
  const isExtensionBuild = process.env.REACT_APP_BUILD_TARGET === "extension";
  const webAppBuildFiles = [
    "index.html",
    "favicon.ico",
    "logo192.png",
    "logo512.png",
    "robots.txt",
    "asset-manifest.json",
  ];
  const extensionBuildFiles = ["icon16.png", "icon48.png", "icon128.png"];

  const manifestFiles = {
    webApp: "build/web-app-manifest.json",
    extension: "build/extension-manifest.json",
  };

  return new FileManagerPlugin({
    events: {
      onEnd: {
        copy: [
          {
            source: isExtensionBuild
              ? manifestFiles.extension
              : manifestFiles.webApp,
            destination: "build/manifest.json",
          },
        ],
        delete: Object.values(manifestFiles).concat(
          (isExtensionBuild ? webAppBuildFiles : extensionBuildFiles).map(
            (filename) => `build/${filename}`,
          ),
        ),
      },
    },
  });
};

module.exports = {
  webpack: {
    configure: (webpackConfig) => {
      const isExtensionBuild =
        process.env.REACT_APP_BUILD_TARGET === "extension";

      // Ensure that external packages are processed by babel-loader
      const { isFound, match } = getLoader(
        webpackConfig,
        loaderByName("babel-loader"),
      );
      if (isFound) {
        const include = Array.isArray(match.loader.include)
          ? match.loader.include
          : [match.loader.include];

        match.loader.include = include.concat(packages);
      }

      // If it's not an extension build, handle file copying/deleting with FileManagerPlugin
      if (!isExtensionBuild) {
        webpackConfig.plugins = webpackConfig.plugins.concat(
          getFileManagerPlugin(),
        );
      } else {
        // For extension builds, configure for single bundle and background script
        webpackConfig.optimization.splitChunks = {
          cacheGroups: {
            default: false,
          },
        };

        webpackConfig.optimization.runtimeChunk = false;

        webpackConfig.entry = {
          main: path.join(__dirname, "src/index.tsx"),
        };

        // Filenames of bundles without `[contenthash]`
        webpackConfig.output.filename = "[name].js";

        // Remove MiniCssExtractPlugin, as it's used with default config that includes `[contenthash]`
        webpackConfig.plugins = webpackConfig.plugins
          .filter((plugin) => !(plugin instanceof MiniCssExtractPlugin))
          .concat(new MiniCssExtractPlugin(), getFileManagerPlugin());
      }

      return webpackConfig;
    },
  },
};
