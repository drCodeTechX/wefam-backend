export const isValidDate = (dateString) => {
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(dateString)) return false;
  const date = new Date(dateString);
  return date instanceof Date && !isNaN(date);
};

export const isValidLevel = (level) => {
  const validLevels = ["4", "5", "6", "7_0", "7_1", "7_2", "8"];
  return validLevels.includes(level);
};

export const isValidMemberType = (type) => {
  return type === 'PARENT' || type === 'CHILD';
};
