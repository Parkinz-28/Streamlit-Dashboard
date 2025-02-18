import React, { useState } from "react";
import {
  HvBadge,
  HvBaseDropdown,
  HvEmptyState,
  HvGrid,
  HvIconButton,
  HvPanel,
  HvTypography,
  theme,
} from "@hitachivantara/uikit-react-core";
import { Alert, Info } from "@hitachivantara/uikit-react-icons";
import { useTranslation } from "react-i18next";
import DownloadFileNotification from "./DownloadFileNotification";
import { css } from "@emotion/css";
import { MARK_AS_READ } from "@core/services/dataService/shared/mutations";
import { GET_ZIP_DOWNLOAD_NOTIFICATION } from "@core/services/dataService/shared/subscriptions";
import { useMutation, useSubscription } from "@apollo/client";

const styles = {
  container: css({
    transform: "translate3d(0px, 66px, 0px) !important",   
    zIndex: theme.zIndices.overlay,
    "& .HvBaseDropdown-panel": {
      borderRadius: theme.radii.round,
      border: "none",
      boxShadow: `0px 2px 12px 0px rgba(65, 65, 65, 0.12)`,
    },
  }),
  popperStyle: css({
    width: 400,
    maxHeight: "80vh",
    boxShadow: theme.colors.shadow,
  }),
  headerStyle: css({
    alignContent: "center",
    height: theme.sizes.sm,
    position: "sticky",
    top: 0,
    zIndex: 1,
    backgroundColor: theme.colors.atmo1,
  }),
  notification: css({
    padding: 0,
    minHeight: 100,
    alignContent: "center",
  }),
  notificationList: css({
    overflow: "auto",
    maxHeight: "60vh",
  }),
  dropDownContainer: css({
    width: theme.sizes.sm,
    height: theme.sizes.sm,
  }),
};


const sevenDaysAgoUTCString = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toUTCString(); // 7 days ago


/**
 * @description
 * The NotificationPanel component fetches notifications from a backend (simulated here with static data)
 * and displays them in a popper when the notification button is clicked. If there are no notifications,
 * an empty state message is shown.
 *
 * @function
 * @name NotificationPanel
 */
const NotificationPanel = () => {
  const { t } = useTranslation();

  const [notifications, setNotifications] = useState([]);

  const [updateIsRead] = useMutation(MARK_AS_READ, { fetchPolicy: "no-cache" });

  useSubscription(GET_ZIP_DOWNLOAD_NOTIFICATION, {
    variables: {
      isOlder: sevenDaysAgoUTCString, // Fetch notifications from the last 7 days
    },
    onData: (res) => {
      const newNotifications = res?.data?.data?.zip_file_request_users;
      setNotifications(newNotifications);
    },
    onError: (error) => {
      console.error("Error fetching notifications", error);
    }
  });

  const markAsRead = (notification) => {
    if (!notification?.is_read) {
      updateIsRead({
        variables: { request_id: notification?.request_id, is_read: true },
      });
    }
  };

  const unreadCount = notifications?.filter?.((notification) => !notification?.is_read)?.length ?? 0;

  const emptyNotification = () => {
    return (
      <HvPanel className={styles.notification}>
        <HvEmptyState icon={<Info />} message={t("Global.NoNotifications")} />
      </HvPanel>
    );
  };

  return (
    <HvBaseDropdown
      classes={{ 
        root: styles.dropDownContainer,
        container: styles.container
      }}
      component={
        <HvIconButton id="notification-btn" title={t("Global.Notifications")}>
          <HvBadge
            id="notification-badge"
            label={unreadCount}
            maxCount={99}
            showCount
            icon={<Alert />}
          />
        </HvIconButton>
      }
      variableWidth={true}
      placement="left"
      disablePortal
    >
      <HvPanel
        className={styles.popperStyle}
        placement="bottomStart"
        id={"edit-paper"}
      >
        <HvGrid gap={2} display="grid" className="notification-panel">
          <header id="notification-header" className={styles.headerStyle}>
            <HvTypography variant="title4">
              {t("Global.Notifications")}
            </HvTypography>
          </header>
          <HvGrid id="notification-list" className={styles.notificationList}>
            {notifications?.length === 0
              ? emptyNotification()
              : notifications
                  ?.slice()
                  ?.sort(
                    (a, b) =>
                      new Date(b.zip_file_request.updated_at) -
                      new Date(a.zip_file_request.updated_at)
                  )
                  ?.map?.((notification) => (
                    <DownloadFileNotification
                      key={notification.request_id}
                      notification={notification}
                      markAsRead={markAsRead}
                    />
                  ))}
          </HvGrid>
        </HvGrid>
      </HvPanel>
    </HvBaseDropdown>
  );
};

export default React.memo(NotificationPanel);
