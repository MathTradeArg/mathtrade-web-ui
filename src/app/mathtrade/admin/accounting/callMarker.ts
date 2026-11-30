export const createCallMarker = <Call extends string>(setCall: (call: Call) => void) => {
  const markers = new Map<Call, () => void>();
  return (call: Call) => {
    let marker = markers.get(call);
    if (!marker) {
      marker = () => setCall(call);
      markers.set(call, marker);
    }
    return marker;
  };
};
