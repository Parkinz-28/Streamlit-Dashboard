const adjustCanvasViewport = (ref,reactFlowInstance) => {

    const elementRef = ref.current;

    const viewportWidth = window.innerWidth || document.documentElement.clientWidth;
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
    const getViewportDataOfCanvas = reactFlowInstance.getViewport()

    const position = elementRef.getBoundingClientRect();

    const rightPos = position.right + window.scrollX;
    const bottomPos = position.bottom + window.scrollY;

    if (rightPos - viewportWidth > 0) {
      let widthDifference = rightPos - viewportWidth

      reactFlowInstance?.setViewport({
        x: getViewportDataOfCanvas.x - 40,
        y: getViewportDataOfCanvas.y,
        zoom: getViewportDataOfCanvas.zoom,
      });
    }

    if (bottomPos - viewportHeight > 0) {
      let heightDifference = bottomPos - viewportHeight

      props.data.reactFlowInstance?.setViewport({
        x: getViewportDataOfCanvas.x,
        y: getViewportDataOfCanvas.y - heightDifference,
        zoom: getViewportDataOfCanvas.zoom,
      });
    }
}

export default adjustCanvasViewport