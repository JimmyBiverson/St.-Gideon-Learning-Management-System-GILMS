export const zoomIsEnabled = (config: ZoomConfigFields) => {
   if (config.meetings_enabled !== undefined) return config.meetings_enabled;
   const {
      zoom_account_email,
      zoom_account_id,
      zoom_client_id,
      zoom_client_secret,
   } = config;

   return Boolean(
      zoom_account_email &&
      zoom_account_id &&
      zoom_client_id &&
      zoom_client_secret,
   );
};

export const zoomSDKIsEnabled = (config: ZoomConfigFields) => {
   if (config.sdk_enabled !== undefined) return config.sdk_enabled;
   const { zoom_web_sdk, zoom_sdk_client_id, zoom_sdk_client_secret } = config;

   return Boolean(zoom_web_sdk && zoom_sdk_client_id && zoom_sdk_client_secret);
};
