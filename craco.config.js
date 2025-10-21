module.exports = {
  webpack: {
    configure: (webpackConfig) => {
      webpackConfig.ignoreWarnings = [
        /Critical dependency: require function is used in a way in which dependencies cannot be statically extracted/,
        /Failed to parse source map/,
      ];
      return webpackConfig;
    }
  }
};