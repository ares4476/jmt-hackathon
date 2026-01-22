const fs = require('fs');
const https = require('https');
const http = require('http');

// Function to follow redirects and get final URL
function followRedirect(url, maxRedirects = 5) {
    return new Promise((resolve, reject) => {
        if (maxRedirects <= 0) {
            return resolve(url);
        }

        const protocol = url.startsWith('https') ? https : http;
        
        const req = protocol.get(url, { 
            headers: { 
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
        }, (res) => {
            if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
                // Follow redirect
                let redirectUrl = res.headers.location;
                if (!redirectUrl.startsWith('http')) {
                    const urlObj = new URL(url);
                    redirectUrl = urlObj.origin + redirectUrl;
                }
                resolve(followRedirect(redirectUrl, maxRedirects - 1));
            } else {
                resolve(url);
            }
        });

        req.on('error', (err) => {
            resolve(url); // Return original URL on error
        });

        req.setTimeout(5000, () => {
            req.destroy();
            resolve(url);
        });
    });
}

// Function to extract lat/lon from Google Maps URL
function extractLatLonFromGoogleMapsUrl(url) {
    try {
        // Handle different Google Maps URL formats
        const patterns = [
            // Standard format: @lat,lon,zoom
            /@(-?\d+\.\d+),(-?\d+\.\d+)/,
            // Search format with query parameters
            /q=(-?\d+\.\d+),(-?\d+\.\d+)/,
            // Place format - !3d is lat, !4d is lon
            /!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/,
            // API format
            /center=(-?\d+\.\d+),(-?\d+\.\d+)/,
            // ftid format with coordinates
            /data=.*!8m2!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/
        ];

        for (const pattern of patterns) {
            const match = url.match(pattern);
            if (match) {
                return {
                    lat: parseFloat(match[1]),
                    lon: parseFloat(match[2])
                };
            }
        }

        // If no patterns match, try to extract from URL parameters
        const urlObj = new URL(url);
        const lat = urlObj.searchParams.get('lat') || urlObj.searchParams.get('latitude');
        const lon = urlObj.searchParams.get('lon') || urlObj.searchParams.get('lng') || urlObj.searchParams.get('longitude');
        
        if (lat && lon) {
            return {
                lat: parseFloat(lat),
                lon: parseFloat(lon)
            };
        }

        return null;
    } catch (error) {
        console.error('Error parsing URL:', url, error);
        return null;
    }
}

// Function to fetch branch data from API
async function fetchBranches(shopId=209) {
    return new Promise((resolve, reject) => {
        const url = `https://n8n.jmtnetwork.co.th/webhook/hk/branch-list?shopid=${shopId}`;
        
        https.get(url, (res) => {
            let data = '';
            
            res.on('data', (chunk) => {
                data += chunk;
            });
            
            res.on('end', () => {
                try {
                    const jsonData = JSON.parse(data);
                    resolve(jsonData);
                } catch (error) {
                    reject(error);
                }
            });
        }).on('error', (error) => {
            reject(error);
        });
    });
}

// Main function to process branches and create CSV
async function processBranchesToCSV(shopId, outputPath = 'branches_latlon.csv') {
    try {
        console.log(`Fetching branches for shop ID: ${shopId}`);
        const branches = await fetchBranches(shopId);
        
        if (!Array.isArray(branches)) {
            throw new Error('API returned non-array data');
        }

        console.log(`Found ${branches.length} branches`);
        console.log(`Following redirects to extract coordinates...\n`);

        // Prepare CSV data
        const csvHeaders = ['ShopID', 'BranchID', 'BranchName', 'BranchLocation', 'Latitude', 'Longitude', 'Status'];
        let csvContent = csvHeaders.join(',') + '\n';

        let processedCount = 0;
        let successCount = 0;

        for (const branch of branches) {
            processedCount++;
            console.log(`Processing ${processedCount}/${branches.length}: ${branch.BranchName}`);
            
            let latLon = null;
            
            // First try to extract from original URL
            latLon = extractLatLonFromGoogleMapsUrl(branch.BranchLocation);
            
            // If failed, follow redirect to get full URL
            if (!latLon && branch.BranchLocation) {
                try {
                    const fullUrl = await followRedirect(branch.BranchLocation);
                    console.log(`  → Resolved: ${fullUrl.substring(0, 80)}...`);
                    latLon = extractLatLonFromGoogleMapsUrl(fullUrl);
                } catch (err) {
                    console.log(`  → Failed to follow redirect`);
                }
            }
            
            const row = [
                branch.ShopID || '',
                branch.BranchID || '',
                `"${branch.BranchName || ''}"`,
                `"${branch.BranchLocation || ''}"`,
                latLon ? latLon.lat : '',
                latLon ? latLon.lon : '',
                latLon ? 'Success' : 'Failed to extract'
            ];
            
            if (latLon) {
                successCount++;
                console.log(`  ✅ Lat: ${latLon.lat}, Lon: ${latLon.lon}`);
            } else {
                console.log(`  ❌ Could not extract coordinates`);
            }
            
            csvContent += row.join(',') + '\n';
        }

        // Write to CSV file
        fs.writeFileSync(outputPath, csvContent, 'utf8');
        
        console.log(`\n✅ Processing complete!`);
        console.log(`📊 Total branches: ${branches.length}`);
        console.log(`✅ Successfully extracted: ${successCount}`);
        console.log(`❌ Failed: ${branches.length - successCount}`);
        console.log(`📁 CSV saved to: ${outputPath}`);
        
    } catch (error) {
        console.error('❌ Error:', error.message);
    }
}

// Get shop ID from command line arguments or use default
const shopId = process.argv[2] || '1'; // Default to shop ID 1 if not provided
const outputPath = process.argv[3] || 'branches_latlon.csv';

console.log('🚀 Starting lat/lon extraction from Google Maps URLs...');
processBranchesToCSV(shopId, outputPath);
