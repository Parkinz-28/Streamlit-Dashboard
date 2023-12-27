import { HvGrid, HvTypography } from '@hitachivantara/uikit-react-core'
import { ICONS } from '@assets/icons/icons'
import React from 'react'

function EmptyVariable() {
  return (
    <HvGrid style={{minWidth: 350, minHeight: 200}}>
        <div style={{display: "flex", justifyContent: "center"}}>
        <img src={ICONS.DATABINDINGAMPERSAND} alt=''></img>
        </div>
        <HvTypography style={{textAlign: "center"}}>NO VARIBALES</HvTypography>
    </HvGrid>
  )
}

export default EmptyVariable