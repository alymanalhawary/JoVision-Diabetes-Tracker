export const getBadgeColor = (value: number) => {
  if (value > 180) {
    return {
      backgroundColor: '#fee2e2',
      borderColor: '#dc2626',
    };
  }

  if (value < 70) {
    return {
      backgroundColor: '#ffedd5',
      borderColor: '#f97316',
    };
  }

  return {
    backgroundColor: '#dcfce7',
    borderColor: '#16a34a',
  };
};

export const getBadgeTextColor = (value: number) => {
  if (value > 180) {
    return '#b91c1c';
  }

  if (value < 70) {
    return '#c2410c';
  }

  return '#15803d';
};

export const getReadingStatus = (value: number) => {
  if (value > 180) {
    return 'High';
  }

  if (value < 70) {
    return 'Low';
  }

  return 'Normal';
};
