import { useRef } from 'react';
import { useSelector } from 'react-redux';

// useSelector without re-render (returns a ref so you have to use '.current' to access the value)
// the idea is to use this hook when you only want to listen to some state for conditional logic in a callback
// i.e. when the state in question changes, you don't want to cause a re-render but still want to be able to use this updated state in some callback fn

// NOTE: Try and avoid using this if you can
// possible alternatives are ensuring all children are memoized properly (including useCallbacks and useMemos for all props passed)
// if the selector in question is being used in a callback sent to children, then maybe directly have a useRef in parent and make the callback use the ref value instead
// that way, the callback fn sent to children need not change even though the selector in question results in re-render of parent.
export default function useSelectorRef(selector) {
  const ref = useRef();

  // basically a hack!!
  // we're using the comparator function to set the current value in the ref
  // and then we return true, so that even when the value changes, we don't re-render
  // this hack breaks the react dev tools (and possibly other tooling) because the inner selector there will always show the original value only
  const initialValue = useSelector(selector, (_, value) => {
    ref.current = value;
    return '{CONSTANT}';
  });

  // the reason we have this weird thing here is that in production, redux doesn't even run our comparison function
  // that means initially our ref value will be undefined. So we take the initial value from the useSelector.
  // if the value is this {CONSTANT}, we know that our comparison function returned this, and thus ref already updated,
  // but if it's anything else, then we should update the ref.current now, because our comparison function was not run.
  if (initialValue !== '{CONSTANT}') {
    ref.current = initialValue;
  }

  return ref;
}