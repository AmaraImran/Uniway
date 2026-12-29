const appJson = require("./app.json");

module.exports = ({ config }) => {
  const expo = {
    ...appJson.expo,
    ...config,
  };

  const googleMapsApiKey =
    process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ||
    process.env.GOOGLE_MAPS_API_KEY;
  console.log("Maps key present:", !!googleMapsApiKey);
  if (googleMapsApiKey) {
    expo.android = {
      ...expo.android,
      config: {
        ...expo.android?.config,
        googleMaps: {
          apiKey: googleMapsApiKey,
        },
      },
    };
    expo.ios = {
      ...expo.ios,
      config: {
        ...expo.ios?.config,
        googleMapsApiKey,
      },
    };
  }

  return {
    ...appJson,
    expo,
  };
};
