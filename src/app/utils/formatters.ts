/**
 * Utility functions for formatting dates and currency in Indian format
 */

/**
 * Format date to Indian date format (DD/MM/YYYY)
 * @param date - Date string or Date object
 * @returns Formatted date string
 */
export function formatDate(date: string | Date | undefined): string {
  if (!date) return 'Not scheduled';
  
  try {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    
    // Check if date is valid
    if (isNaN(dateObj.getTime())) return 'Invalid date';
    
    const day = dateObj.getDate().toString().padStart(2, '0');
    const month = (dateObj.getMonth() + 1).toString().padStart(2, '0');
    const year = dateObj.getFullYear();
    
    return `${day}/${month}/${year}`;
  } catch (error) {
    return 'Invalid date';
  }
}

/**
 * Format date to Indian date format with month name (DD MMM YYYY)
 * @param date - Date string or Date object
 * @returns Formatted date string
 */
export function formatDateWithMonth(date: string | Date | undefined): string {
  if (!date) return 'Not scheduled';
  
  try {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    
    // Check if date is valid
    if (isNaN(dateObj.getTime())) return 'Invalid date';
    
    const options: Intl.DateTimeFormatOptions = { 
      day: '2-digit', 
      month: 'short', 
      year: 'numeric' 
    };
    
    return dateObj.toLocaleDateString('en-IN', options);
  } catch (error) {
    return 'Invalid date';
  }
}

/**
 * Format currency in Indian Rupees
 * @param amount - Amount to format
 * @returns Formatted currency string with ₹ symbol
 */
export function formatCurrency(amount: number | undefined): string {
  if (amount === undefined || amount === null) return '₹0';
  
  try {
    // Indian number formatting (with commas in Indian style)
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch (error) {
    return `₹${amount}`;
  }
}

/**
 * Format currency without decimal places
 * @param amount - Amount to format
 * @returns Formatted currency string with ₹ symbol (no decimals)
 */
export function formatCurrencyWhole(amount: number | undefined): string {
  if (amount === undefined || amount === null) return '₹0';
  
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch (error) {
    return `₹${amount}`;
  }
}

/**
 * Format date and time together
 * @param date - Date string or Date object
 * @param time - Time string (HH:MM)
 * @returns Formatted date and time string
 */
export function formatDateTime(date: string | Date | undefined, time: string | undefined): string {
  const formattedDate = formatDateWithMonth(date);
  
  if (!time) return formattedDate;
  
  return `${formattedDate} at ${time}`;
}

/**
 * Get relative time (e.g., "2 days ago", "in 3 days")
 * @param date - Date string or Date object
 * @returns Relative time string
 */
export function getRelativeTime(date: string | Date | undefined): string {
  if (!date) return '';
  
  try {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    if (isNaN(dateObj.getTime())) return '';
    
    const now = new Date();
    const diffInMs = dateObj.getTime() - now.getTime();
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
    
    if (diffInDays === 0) return 'Today';
    if (diffInDays === 1) return 'Tomorrow';
    if (diffInDays === -1) return 'Yesterday';
    if (diffInDays > 1 && diffInDays <= 7) return `In ${diffInDays} days`;
    if (diffInDays < -1 && diffInDays >= -7) return `${Math.abs(diffInDays)} days ago`;
    
    return formatDateWithMonth(date);
  } catch (error) {
    return '';
  }
}
