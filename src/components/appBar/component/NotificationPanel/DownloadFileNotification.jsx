import {
  HvBadge,
  HvGrid,
  HvOverflowTooltip,
  HvPanel,
  HvTimeAgo,
  HvTypography,
  theme,
} from "@hitachivantara/uikit-react-core";
import { OtherStep } from "@hitachivantara/uikit-react-icons";
import PropTypes from "prop-types";
import React from "react";
import { css } from "@emotion/css";
import { useTranslation } from "react-i18next";
import { useMsal } from "@azure/msal-react";
import { getSASUrl } from "@core/services/executionService/downloadAssetRequest";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { getToken } from "@core/services/authService/authService";
import { utilityServiceApiRequest } from "@core/services/authService/authConfig";
import { downloadSasUrl } from "@core/utilities/misc";

const styles = {
  notification: css({
    padding: 0,
    minHeight: 100,
  }),
  badgeSeen: css({
    visibility: "hidden",
  }),
  notificationSeen: css({
    backgroundColor: theme.colors.atmo2,
  }),
  anchorStyle: css({
    cursor: "pointer",
  }),
};

const DownloadFileNotification = ({ notification, markAsRead }) => {
  const { instance } = useMsal();
  const { displayErrorSnackBar } = useSnackBarService();

  const handleDownload = async (evt, notification) => {
    if (notification?.zip_file_request?.zip_file_blob_filepath) {
      await getToken(instance, utilityServiceApiRequest).then((data) => {
        const token = data?.accessToken;
        const payload = {
          fullFilePath: notification?.zip_file_request?.zip_file_blob_filepath,
          isZipFile: true,
        };
        getSASUrl(token, payload)
          .then((res) => {
            downloadSasUrl(res?.data?.sasUrl, evt);
          })
          .catch((error) => {
            displayErrorSnackBar(t("SnackBar.DownloadingFailed"));
          });
      });
    }
    markAsRead(notification);
  };

  const { t } = useTranslation();
  return (
    <HvPanel
      className={`${styles.notification} ${
        notification?.is_read && styles.notificationSeen
      }`}
      onClick={(e) => markAsRead(notification)}
    >
      <HvGrid id="notification-title" display={"flex"} alignItems={"center"} marginRight={theme.sizes.sm}>
        <HvBadge
          id="notification-badge"
          className={notification?.is_read ? styles.badgeSeen : ""}
          icon={<OtherStep />}
        />
        <HvOverflowTooltip
          data={
            <HvTypography id="notification-title" variant="label">
              {`${t("Global.FileReady")}: ${
                notification?.zip_file_request?.zip_file_blob_filepath
                  ?.toString()
                  ?.split("/")
                  ?.pop() ?? notification?.zip_file_request?.node_name
              }`}
            </HvTypography>
          }
        />
      </HvGrid>
      <HvGrid
        id="notification-content"
        marginLeft={theme.sizes.sm}
        marginRight={theme.sizes.lg}
        marginBottom={theme.space.xs}
      >
        <HvTypography
          className={styles.anchorStyle}
          variant="caption1"
          onClick={(e) => handleDownload(e, notification)}
        >
          {t("Global.DownloadFileNotification", {
            fileName:
              notification?.zip_file_request?.zip_file_blob_filepath
                ?.toString()
                ?.split("/")
                ?.pop() ?? notification?.zip_file_request?.node_name,
          })}
        </HvTypography>
        <HvTypography variant="caption1">
          <HvTimeAgo
            justText={true}
            locale="en"
            timestamp={new Date(
              notification?.zip_file_request?.updated_at ?? null
            )?.getTime()}
          />
        </HvTypography>
      </HvGrid>
    </HvPanel>
  );
};

DownloadFileNotification.propTypes = {
  notification: PropTypes.shape({
    request_id: PropTypes.number,
    zip_file_request: PropTypes.shape({
      node_name: PropTypes.string,
      updated_at: PropTypes.string,
      zip_file_blob_filepath: PropTypes.string,
    }),
    is_read: PropTypes.bool,
  }).isRequired,
  markAsRead: PropTypes.func.isRequired,
};

export default React.memo(DownloadFileNotification);
