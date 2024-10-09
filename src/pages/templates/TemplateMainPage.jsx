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

function TemplateMainPage() {
  const {
    navValue,
    onChangeStudies,
    allStudies,
    allTemplates,
    editTemplatePopup,
    setEditTemplatePopup,
    handleClose,
    displayTemplateError,
    setDisplayTemplateError,
    canCancel,
    onCancelClick,
    handleClick,
    previousValueID,
    handleToggle,
    disabled,
    onSubmit,
    showData,
    setInputChanged,
    setIsPublicChanged,
    setDesChanged,
    setPreviousValueID,
    enable,
    setEnable,
    handleDelete,
    setSelectedTemplate,
    handleSearchChange,
    search,
    handleSortChange,
    handleDropDownChange,
    selectedSortOption,
    containerRef,
    setIsRequestApprove
  } = useTemplateMain();

  const styles = {
    flexContainer: {
      display: 'flex',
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
      <div style={styles.flexContainer}>

        <TemplateNavigation
          navValue={navValue}
          onChangeStudies={onChangeStudies}
          templatesNames={allStudies}
        />

        <div style={styles.contentContainer}>
          <SortSearchTemplate
            handleSearchChange={handleSearchChange}
            handleSortChange={handleSortChange}
            handleDropDownChange={handleDropDownChange}
            selectedSortOption={selectedSortOption}
            search={search}
          />

          <TemplateCard
            editTemplatePopup={editTemplatePopup}
            templateData={allTemplates}
            handleClose={handleClose}
            displayTemplateError={displayTemplateError}
            setDisplayTemplateError={setDisplayTemplateError}
            canCancel={canCancel}
            onCancelClick={onCancelClick}
            handleClick={handleClick}
            previousValueID={previousValueID}
            handleToggle={handleToggle}
            disabled={disabled}
            setSelectedTemplate={setSelectedTemplate}
            search={search}
            containerRef={containerRef}
          />
        </div>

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
          headingMessage={t('ConfirmDelete')}
          message={t('ConfirmDeleteMsg')}
          setOpenDeleteConfirmationModal={setEnable}
          onDelete={handleDelete}
          customIcon={<Info />}
          onClose={() => handleClose()}
          onCancelButtonClick={() => handleClose()}
        />

      </div>
    </>
  );
}

export default TemplateMainPage;