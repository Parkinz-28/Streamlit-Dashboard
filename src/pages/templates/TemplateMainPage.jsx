import React from 'react';
import TemplateNavigation from './TemplateNavigation';
import TemplateCard from './TemplateCard';
import useTemplateMain from './useTemplateMain';
import SaveTemplatePopup from '@components/saveTemplates/SaveTemplatePopup';
import DeleteConfirmatioView from '@components/appBar/component/DeleteConfirmationModal/DeleteConfirmatioView';
import { t } from 'i18next';
import { Info } from '@hitachivantara/uikit-react-icons';
import TemplateHeader from './TemplateHeader';
import SortSearchTemplate from './SortSearchTeamplate';
import { HvGrid } from '@hitachivantara/uikit-react-core';

function TemplateMainPage() {
  const {
    navValue,
    onChangeStudies,
    allStudies,
    allTemplates,
    editTemplatePopup,
    setEditTemplatePopup,
    handleClose,
    handleClick,
    previousValueID,
    handleToggle,
    onSubmit,
    showData,
    setInputChanged,
    setIsPublicChanged,
    setDesChanged,
    setPreviousValueID,
    enable,
    setEnable,
    handleDelete,
    handleSearchChange,
    search,
    handleDropDownChange,
    selectedSortOption,
    containerRef,
    setIsRequestApprove,
    loadingdata
  } = useTemplateMain();

  const styles = {
    flexContainer: {
      display: 'flex',
      height: "calc(100% - 64px)"
    },
    contentContainer: {
      display: 'flex',
      flexDirection: 'column',
      flex: 1,
    },
  };

  return (
    <>
      <TemplateHeader />
      <HvGrid style={styles.flexContainer}>

        <TemplateNavigation
          navValue={navValue}
          onChangeStudies={onChangeStudies}
          templatesNames={allStudies}
          loadingdata={loadingdata}
        />

        <HvGrid style={styles.contentContainer}>
          <SortSearchTemplate
            handleSearchChange={handleSearchChange}
            handleDropDownChange={handleDropDownChange}
            selectedSortOption={selectedSortOption}
            search={search}
          />

          <TemplateCard
            editTemplatePopup={editTemplatePopup}
            templateData={allTemplates}
            handleClick={handleClick}
            previousValueID={previousValueID}
            handleToggle={handleToggle}
            search={search}
            containerRef={containerRef}
            loadingdata={loadingdata}
          />
        </HvGrid>

        {editTemplatePopup && (
          <SaveTemplatePopup
            open={editTemplatePopup}
            onClose={() => handleClose()}
            enable={editTemplatePopup}
            setEnable={setEditTemplatePopup}
            onSubmit={onSubmit}
            name={showData}
            setInputChanged={setInputChanged}
            setDesChanged={setDesChanged}
            setIsPublicChanged={setIsPublicChanged}
            setPreviousValueID={setPreviousValueID}
            setIsRequestApprove={setIsRequestApprove}
          />
        )}

        <DeleteConfirmatioView
          openDeleteConfirmationModal={enable}
          headingMessage={t('WorkSpace.ConfirmDelete')}
          message={t('WorkSpace.ConfirmDeleteMsg')}
          setOpenDeleteConfirmationModal={setEnable}
          onDelete={handleDelete}
          customIcon={<Info />}
          onClose={() => handleClose()}
          onCancelButtonClick={() => handleClose()}
        />

      </HvGrid>
    </>
  );
}

export default TemplateMainPage;