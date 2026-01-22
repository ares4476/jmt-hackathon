const fs = require('fs');
const https = require('https');
const { URL } = require('url');

// Enhanced function to extract lat/lon from various map URL formats
function extractLatLonFromMapUrl(url) {
    try {
        // Clean up the URL
        const cleanUrl = url.trim();
        
        // Google Maps patterns
        const googlePatterns = [
            // Standard format: @lat,lon,zoom
            /@(-?\d+\.?\d*),(-?\d+\.?\d*)/,
            // Search format with query parameters
            /q=(-?\d+\.?\d*),(-?\d+\.?\d*)/,
            // Place format
            /!3d(-?\d+\.?\d*)!4d(-?\d+\.?\d*)/,
            // API format
            /center=(-?\d+\.?\d*),(-?\d+\.?\d*)/,
            // ll parameter (latitude,longitude)
            /ll=(-?\d+\.?\d*),(-?\d+\.?\d*)/
        ];

        // Check Google Maps patterns
        for (const pattern of googlePatterns) {
            const match = cleanUrl.match(pattern);
            if (match) {
                return {
                    lat: parseFloat(match[1]),
                    lon: parseFloat(match[2]),
                    source: 'google_maps'
                };
            }
        }

        // Try to extract from URL parameters
        const urlObj = new URL(cleanUrl);
        const lat = urlObj.searchParams.get('lat') || urlObj.searchParams.get('latitude');
        const lon = urlObj.searchParams.get('lon') || urlObj.searchParams.get('lng') || urlObj.searchParams.get('longitude');
        
        if (lat && lon) {
            return {
                lat: parseFloat(lat),
                lon: parseFloat(lon),
                source: 'url_params'
            };
        }

        return null;
    } catch (error) {
        console.error('Error parsing URL:', url, error.message);
        return null;
    }
}

// Function to fetch branch data from API
async function fetchBranches(shopId) {
    return new Promise((resolve, reject) => {
        const url = `https://n8n.jmtnetwork.co.th/webhook/hk/branch-list?shopid=${shopId}`;
        
        const request = https.get(url, (res) => {
            let data = '';
            
            res.on('data', (chunk) => {
                data += chunk;
            });
            
            res.on('end', () => {
                try {
                    const jsonData = JSON.parse(data);
                    resolve(jsonData);
                } catch (error) {
                    reject(new Error(`Failed to parse JSON: ${error.message}`));
                }
            });
        });

        request.on('error', (error) => {
            reject(new Error(`Request failed: ${error.message}`));
        });

        request.setTimeout(10000, () => {
            request.destroy();
            reject(new Error('Request timeout'));
        });
    });
}

// Function to generate CSV content
function generateCSV(branches, shopId) {
    const csvHeaders = [
        'ShopID',
        'BranchID', 
        'BranchName',
        'BranchLocation',
        'Latitude',
        'Longitude',
        'ExtractionStatus',
        'ExtractionSource',
        'ProcessedAt'
    ];
    
    let csvContent = csvHeaders.join(',') + '\n';
    const processedAt = new Date().toISOString();

    branches.forEach((branch, index) => {
        const latLon = extractLatLonFromMapUrl(branch.BranchLocation);
        
        const row = [
            branch.ShopID || shopId,
            branch.BranchID || '',
            `"${(branch.BranchName || '').replace(/"/g, '""')}"`, // Escape quotes in CSV
            `"${(branch.BranchLocation || '').replace(/"/g, '""')}"`,
            latLon ? latLon.lat : '',
            latLon ? latLon.lon : '',
            latLon ? 'Success' : 'Failed to extract coordinates',
            latLon ? latLon.source : 'none',
            processedAt
        ];
        
        csvContent += row.join(',') + '\n';
    });

    return csvContent;
}

// Main processing function
async function processShopBranches(shopId, outputDir = './output') {
    try {
        console.log(`🏪 Processing Shop ID: ${shopId}`);
        console.log(`📥 Fetching branch data...`);
        
        const branches = await fetchBranches(shopId);
        
        if (!Array.isArray(branches)) {
            throw new Error(`API returned non-array data: ${typeof branches}`);
        }

        console.log(`✅ Found ${branches.length} branches`);
        
        // Create output directory if it doesn't exist
        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
        }

        // Generate CSV content
        const csvContent = generateCSV(branches, shopId);
        
        // Create filename with timestamp
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
        const filename = `shop_${shopId}_branches_${timestamp}.csv`;
        const filepath = `${outputDir}/${filename}`;
        
        // Write CSV file
        fs.writeFileSync(filepath, csvContent, 'utf8');
        
        // Calculate statistics
        const successCount = branches.filter(branch => 
            extractLatLonFromMapUrl(branch.BranchLocation) !== null
        ).length;
        
        console.log(`\n📊 Processing Summary:`);
        console.log(`   Total branches: ${branches.length}`);
        console.log(`   ✅ Successfully extracted: ${successCount}`);
        console.log(`   ❌ Failed: ${branches.length - successCount}`);
        console.log(`   📁 CSV saved to: ${filepath}`);
        
        return {
            shopId,
            totalBranches: branches.length,
            successCount,
            failedCount: branches.length - successCount,
            filepath
        };
        
    } catch (error) {
        console.error(`❌ Error processing shop ${shopId}:`, error.message);
        throw error;
    }
}

// Function to process multiple shops
async function processMultipleShops(shopIds, outputDir = './output') {
    console.log(`🚀 Processing ${shopIds.length} shops...`);
    
    const results = [];
    
    for (const shopId of shopIds) {
        try {
            const result = await processShopBranches(shopId, outputDir);
            results.push(result);
        } catch (error) {
            results.push({
                shopId,
                error: error.message,
                totalBranches: 0,
                successCount: 0,
                failedCount: 0
            });
        }
    }
    
    // Generate summary report
    const totalBranches = results.reduce((sum, r) => sum + (r.totalBranches || 0), 0);
    const totalSuccess = results.reduce((sum, r) => sum + (r.successCount || 0), 0);
    const totalFailed = results.reduce((sum, r) => sum + (r.failedCount || 0), 0);
    
    console.log(`\n🎉 Overall Summary:`);
    console.log(`   Total shops processed: ${results.length}`);
    console.log(`   Total branches: ${totalBranches}`);
    console.log(`   ✅ Total successful extractions: ${totalSuccess}`);
    console.log(`   ❌ Total failed: ${totalFailed}`);
    console.log(`   📈 Success rate: ${totalBranches > 0 ? ((totalSuccess / totalBranches) * 100).toFixed(2) : 0}%`);
    
    return results;
}

// CLI interface
async function main() {
    const args = process.argv.slice(2);
    
    if (args.length === 0) {
        console.log(`
🗺️  Google Maps Lat/Lon Extractor for Branch Data

Usage:
  node extract-latlon-advanced.js <shopId>                    # Process single shop
  node extract-latlon-advanced.js <shopId1,shopId2,shopId3>   # Process multiple shops
  node extract-latlon-advanced.js --all                       # Process all shops (if implemented)
  
Examples:
  node extract-latlon-advanced.js 1
  node extract-latlon-advanced.js 1,2,3
  node extract-latlon-advanced.js 1 ./custom-output
        `);
        return;
    }

    try {
        let shopIds, outputDir = './output';
        
        // Check if custom output directory is provided
        if (args.length >= 2 && !args[1].includes(',')) {
            outputDir = args[1];
            shopIds = args[0].split(',').map(id => id.trim());
        } else {
            shopIds = args[0].split(',').map(id => id.trim());
        }
        
        // Convert to numbers and validate
        shopIds = shopIds.map(id => {
            const num = parseInt(id);
            if (isNaN(num)) {
                throw new Error(`Invalid shop ID: ${id}`);
            }
            return num;
        });
        
        if (shopIds.length === 1) {
            await processShopBranches(shopIds[0], outputDir);
        } else {
            await processMultipleShops(shopIds, outputDir);
        }
        
    } catch (error) {
        console.error('❌ Fatal error:', error.message);
        process.exit(1);
    }
}

// Run if called directly
if (require.main === module) {
    main();
}

module.exports = {
    extractLatLonFromMapUrl,
    fetchBranches,
    processShopBranches,
    processMultipleShops
};
