import { readSheet, addRowToSheet } from '@/lib/google-sheets/client'
import { createSuccessResponse, createErrorResponse } from '@/lib/auth'
import { Product } from '@/types'

// Never cache this route: the sheet can change at any time
export const dynamic = 'force-dynamic'

function generateProductID(): string {
  return `PROD-${Date.now().toString(36).toUpperCase()}`
}

// Shows the real error while developing, a generic one in production
function errorText(base: string, error: unknown): string {
  if (process.env.NODE_ENV === 'production') return base
  return `${base}: ${error instanceof Error ? error.message : String(error)}`
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const category = url.searchParams.get('category')
    const search = url.searchParams.get('search')?.toLowerCase()

    const rows = await readSheet('Products')

    // Sheets return every cell as a string, so convert Price to a number and Blazers to array
    let products = rows.map((row) => ({
      ...row,
      Price: Number(row.Price) || 0,
      Matching_Blazers: row.Matching_Blazers ? String(row.Matching_Blazers).split(',').map((url: string) => url.trim()).filter(Boolean) : [],
    }))

    if (category) {
      products = products.filter((p) => p.Category === category)
    }

    if (search) {
      products = products.filter(
        (p) =>
          (p.Product_Name ?? '').toLowerCase().includes(search) ||
          (p.Description ?? '').toLowerCase().includes(search)
      )
    }

    return createSuccessResponse(products)
  } catch (error) {
    console.error('Error reading products:', error)
    return createErrorResponse(errorText('Failed to read products', error), 500)
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Handle Bulk Insert
    if (body.bulk && Array.isArray(body.bulk)) {
      const productsToInsert = body.bulk.map((item: any) => {
        const price = Number(item.Price);
        if (!item.Product_Name || !item.Category || Number.isNaN(price) || !item.Tie_Image_URL) {
          throw new Error('Missing required fields (Name, Category, Price, Tie Image) in one or more products');
        }
        return {
          Product_ID: generateProductID(),
          Product_Name: item.Product_Name,
          Category: item.Category,
          Price: price,
          Description: item.Description || '',
          Tie_Image_URL: item.Tie_Image_URL,
          Matching_Blazers: Array.isArray(item.Matching_Blazers) ? item.Matching_Blazers.join(',') : (item.Matching_Blazers || ''),
        };
      });

      for (const product of productsToInsert) {
        await addRowToSheet('Products', product as any);
      }

      return createSuccessResponse({ count: productsToInsert.length }, 201);
    }

    // Handle Single Insert
    const price = Number(body.Price);

    if (!body.Product_Name || !body.Category || Number.isNaN(price) || !body.Tie_Image_URL) {
      return createErrorResponse('Missing required fields (Name, Category, Price, Tie Image)', 400);
    }

    const product = {
      Product_ID: generateProductID(),
      Product_Name: body.Product_Name,
      Category: body.Category,
      Price: price,
      Description: body.Description || '',
      Tie_Image_URL: body.Tie_Image_URL,
      // Store array as comma-separated string for Google Sheets
      Matching_Blazers: Array.isArray(body.Matching_Blazers) ? body.Matching_Blazers.join(',') : (body.Matching_Blazers || ''),
    };

    await addRowToSheet('Products', product as any);

    return createSuccessResponse(product, 201);
  } catch (error) {
    console.error('Error creating product:', error);
    return createErrorResponse(
      errorText('Failed to create product', error),
      500
    );
  }
}
