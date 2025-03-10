import { useState, useCallback, useEffect } from 'react';
import { addBlocker, removeBlocker, completePendingAction } from './blockableActionsService';

export const useActionBlocker = (name, shouldBlockCallback) => {

  const [state, setState] = useState('idle');

  const callBackWrapper = () => {
    const shouldBlock = shouldBlockCallback();
    if (shouldBlock) { setState('blocked'); }
    return shouldBlock;
  }

  addBlocker(name, callBackWrapper);

  const reset = useCallback(() => {
    setState('idle');
  }, []);

  const proceed = useCallback(() => {
    setState('idle');
    completePendingAction();
  });

  // cleanup
  useEffect(() => {
    return () => {
      removeBlocker(name);
    }
  }, []);


  return { state, proceed, reset };

}