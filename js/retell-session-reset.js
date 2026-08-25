(function () {
  try {
    // Sweetpea Space does not use localStorage for other site features.
    // Clear it BEFORE Retell loads so previous chat sessions cannot be resumed/viewed.
    localStorage.clear();
  } catch (error) {
    console.warn('Unable to clear previous Retell chat session:', error);
  }
})();
