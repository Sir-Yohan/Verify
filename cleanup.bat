#!/bin/bash
# Cleanup script for E-Certificate Verification System
# Removes development and temporary files

echo "Cleaning up development files..."

# Remove log files
rm -f php/debug.log
rm -f php/qr_error.log
rm -f php/logs/error.log
rm -f php/logs/verification_cache.json

# Remove any temporary files
find . -name "*.tmp" -delete
find . -name "*.bak" -delete
find . -name "*~" -delete

# Remove any IDE files
find . -name ".DS_Store" -delete
find . -name "Thumbs.db" -delete

echo "Cleanup complete."
echo "Ready for deployment."