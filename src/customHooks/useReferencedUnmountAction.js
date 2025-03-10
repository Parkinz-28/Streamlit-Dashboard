import { useEffect, useRef } from 'react';

// if you want to perform an unmount action that requires access to latest state of component, then you need to use references to mirror that state
// it's a log of boiler plate and this is basically a convenient hook that lets you do that
// simply pass the a function that you would want to execute on unamount (and you can directly use your state variables in that function)
// this hook will take care of the rest
export const useReferencedUnmountAction = (actionFn) => {

  // keep the latest action function provided in a ref
  const actionRef = useRef(actionFn);

  // update the ref fn every time the action fn changes
  useEffect(() => {
    actionRef.current = actionFn;
  }, [actionFn]);

  // the unmount function
  useEffect(() => {
    return () => {
      // we now have access to the latest scoped action function and can simply call it
      typeof actionRef.current === 'function' && actionRef.current();
    }
  }, []);
}