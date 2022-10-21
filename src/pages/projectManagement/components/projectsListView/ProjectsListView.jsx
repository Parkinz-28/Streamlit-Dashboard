import { Reload, UnselectedPageXS, MoreOptionsHorizontal, Pin, RadioButtonUnselected } from '@hitachivantara/uikit-react-icons'
import { HvAvatar, HvButton, HvContainer, HvPanel, HvTag, HvTypography } from '@hitachivantara/uikit-react-core'
import React from 'react'
import { display } from '@mui/system'

function ProjectsListView() {
  const value = [{ id: '1', event: { description: "Risk of Downtime", timestamp: "Just now" }, probability: "88%", timeHorizon: "23h" }]
  // { id: '2', event: { description: "Risk of Runtime", timestamp: "2 hours" }, probability: "80%", timeHorizon: "23h" }]
  return (
    <HvContainer style={{ display: "flex", backgroundColor: "#FFFFFF", height: "72px", padding: "0% 0%", justifyContent: "space-around" }}>
      <HvContainer style={{ display: "flex", alignItems: "center", padding: "0% 0%", justifyContent: "flex-start" }}>
        <HvAvatar size='XS' style={{ marginLeft: "24px" }}>GL</HvAvatar>
        <HvTypography variant='sTitle' style={{ marginLeft: "24px" }}>Grid Link</HvTypography>
        <HvTag label="Type: Bipole" style={{ marginLeft: "8px" }} />
      </HvContainer>
      <HvContainer style={{ display: "flex", alignItems: "center", padding: "0% 0%" }}>
        <HvButton category='secondary' style={{ marginLeft: "10px" }}>EXPERT GROUP</HvButton>
        <HvButton category='secondary' style={{ marginLeft: "10px" }}>TENDER</HvButton>
        <HvButton category='secondary' style={{ marginLeft: "10px" }}>EXECUTION</HvButton>
      </HvContainer>
      <HvContainer style={{ display: "flex", alignItems: "center", padding: "0% 0%", justifyContent: "flex-end", marginRight: "24px" }}>
        <HvTypography style={{ display: "flex", alignItems: "center" }}><Reload />Yesterday</HvTypography>
        <HvButton startIcon={<RadioButtonUnselected />} category="ghost">Draft</HvButton>
        <HvButton icon category="ghost"><Pin /></HvButton>
        <HvButton icon category="ghost"><MoreOptionsHorizontal /></HvButton>
      </HvContainer>
    </HvContainer>
  )
}

export default ProjectsListView