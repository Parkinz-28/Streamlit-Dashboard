import useOnScreen from './useOnScreen';
import React, { useRef, useDeferredValue } from 'react';
import { theme } from '@hitachivantara/uikit-react-core';
import PropTypes from 'prop-types';

function OnScreenRenderer({ children, itemHeight, itemCount, buffer, rootElementId, rootElement, neverDestroy, identifiers }) {

  const ref = useRef(null);
  const root = rootElement || document.querySelector(`#${rootElementId}`);
  const isOnScreen = useOnScreen(ref, root, buffer);

  const hasEverBeenOnScreen = useRef(false);
  hasEverBeenOnScreen.current = hasEverBeenOnScreen.current || isOnScreen;

  const shouldRender = useDeferredValue((neverDestroy && hasEverBeenOnScreen.current) || isOnScreen);

  let linearGradient = `repeating-linear-gradient(
    to bottom,
    transparent,
    transparent ${itemHeight - 1}px,
    ${theme.colors.atmo4} ${itemHeight -1}px,
    ${theme.colors.atmo4} ${itemHeight}px
  )`;

  return (
    <div ref={ref}>
      {!shouldRender && (
        <div 
          tabIndex="0" //NOSONAR - to make it focusable (when down arrow is clicked on parameters above)
          style={{ height: itemHeight * itemCount, background: linearGradient, outline: 'none' }} 
          data-identifiers={identifiers} 
        />
      )}
      {shouldRender && children}
    </div>
  )

};

OnScreenRenderer.propTypes = {
  children: PropTypes.node,
  itemHeight: PropTypes.number,
  itemCount: PropTypes.number,
  buffer: PropTypes.number,
  rootElementId: PropTypes.string,
  rootElement: PropTypes.node,
  neverDestroy: PropTypes.bool,
  identifiers: PropTypes.string
};

export default React.memo(OnScreenRenderer);