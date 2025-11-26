// Barcode Service - Smart Homemate

/**
 * Lookup product information by barcode using Open Food Facts API
 * @param {string} barcode - Product barcode
 * @returns {Promise<Object>} Product information
 */
export async function lookupBarcode(barcode) {
  try {
    const url = `https://world.openfoodfacts.org/api/v0/product/${barcode}.json`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error('API 요청 실패');
    }

    const data = await response.json();

    if (data.status === 1 && data.product) {
      const product = data.product;

      return {
        found: true,
        barcode: barcode,
        name: product.product_name_ko || product.product_name || '알 수 없는 제품',
        brand: product.brands || '',
        category: inferCategory(product.categories || ''),
        imageUrl: product.image_url || null,
        quantity: product.quantity || '',
        raw: product
      };
    } else {
      throw new Error('PRODUCT_NOT_FOUND');
    }
  } catch (error) {
    if (error.message === 'PRODUCT_NOT_FOUND') {
      return {
        found: false,
        barcode: barcode,
        error: 'PRODUCT_NOT_FOUND'
      };
    }

    console.error('Barcode lookup error:', error);
    throw error;
  }
}

/**
 * Infer product category from Open Food Facts categories
 * @param {string} categories
 * @returns {string}
 */
function inferCategory(categories) {
  const categoryLower = categories.toLowerCase();

  if (categoryLower.includes('cleaning') || categoryLower.includes('세제') || categoryLower.includes('청소')) {
    return 'cleaning';
  }

  if (categoryLower.includes('bathroom') || categoryLower.includes('욕실') || categoryLower.includes('샴푸') || categoryLower.includes('비누')) {
    return 'bathroom';
  }

  if (categoryLower.includes('baby') || categoryLower.includes('유아') || categoryLower.includes('기저귀')) {
    return 'baby';
  }

  if (categoryLower.includes('laundry') || categoryLower.includes('세탁')) {
    return 'laundry';
  }

  if (categoryLower.includes('kitchen') || categoryLower.includes('주방')) {
    return 'kitchen';
  }

  return 'other';
}

/**
 * Initialize barcode scanner
 * @param {string} elementId - HTML element ID for scanner
 * @param {Function} onSuccess - Callback for successful scan
 * @param {Function} onError - Callback for errors
 * @returns {Object} Scanner instance
 */
export function initBarcodeScanner(elementId, onSuccess, onError) {
  if (typeof Html5Qrcode === 'undefined') {
    throw new Error('Html5Qrcode library not loaded');
  }

  const html5QrCode = new Html5Qrcode(elementId);

  const config = {
    fps: 10,
    qrbox: { width: 250, height: 250 },
    aspectRatio: 1.0
  };

  return {
    start: async () => {
      try {
        await html5QrCode.start(
          { facingMode: 'environment' },
          config,
          (decodedText) => {
            if (onSuccess) {
              onSuccess(decodedText);
            }
          },
          (errorMessage) => {
            // Ignore scan errors (happens when nothing is detected)
          }
        );
      } catch (error) {
        if (onError) {
          onError(error);
        }
      }
    },

    stop: async () => {
      try {
        await html5QrCode.stop();
      } catch (error) {
        console.error('Error stopping scanner:', error);
      }
    },

    isScanning: () => {
      return html5QrCode.isScanning;
    }
  };
}

/**
 * Validate barcode format
 * @param {string} barcode
 * @returns {boolean}
 */
export function isValidBarcode(barcode) {
  // Common barcode formats: EAN-13, EAN-8, UPC-A, UPC-E
  const barcodePattern = /^(\d{8}|\d{12}|\d{13}|\d{14})$/;
  return barcodePattern.test(barcode);
}

/**
 * Search barcode in local database (for offline support)
 * @param {string} barcode
 * @returns {Object|null}
 */
export function searchLocalBarcode(barcode) {
  // Common Korean products (can be extended)
  const localDatabase = {
    '8801019606267': { name: '백설 설탕', brand: 'CJ제일제당', category: 'kitchen' },
    '8801062638505': { name: '순창 고추장', brand: '순창', category: 'kitchen' },
    '8801115142614': { name: '해찬들 된장', brand: 'CJ', category: 'kitchen' },
    // Add more common products here
  };

  return localDatabase[barcode] || null;
}
