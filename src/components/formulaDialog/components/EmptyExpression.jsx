import { ICONS } from '@assets/icons/icons'
import { HvGrid, HvTypography } from '@hitachivantara/uikit-react-core'
import React from 'react'

function EmptyExpression() {
  return (
    <HvGrid style={{minWidth: 350, minHeight: 200}}>
        <div style={{display: "flex", justifyContent: "center"}}>
        <img src={ICONS.FUNCTIONFORMULA} alt=''></img>
        </div>
        <HvTypography style={{textAlign: "center"}}>NO PARAMETERS TO SPECIFY FORMULAS TO</HvTypography>
    </HvGrid>
  )
}

export default EmptyExpression