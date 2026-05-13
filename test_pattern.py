import base64
import re

data = """MIIwxQYJKoZIhvcNAQcCoIIwtjCCMLICAQExCzAJBgUrDgMCGgUAMIIg0gYJKoZIhvcNAQcBoIIgwwSCIL88P3htbCB2ZXJzaW9uPSIxLjAiIGVuY29kaW5nPSJVVEYtOCI/Pgo8IURPQ1RZUEUgcGxpc3QgUFVCTElDICItLy9BcHBsZS8vRFREIFBMSVNUIDEuMC8vRU4iICJodHRwOi8vd3d3LmFwcGxlLmNvbS9EVERzL1Byb3BlcnR5TGlzdC0xLjAuZHRkIj4KPHBsaXN0IHZlcnNpb249IjEuMCI+CjxkaWN0PgoJPGtleT5BcHBJRE5hbWU8L2tleT4KCTxzdHJpbmc+WEMgY29tIHhsIE15WEwgR2lhbnQtc3RhZ2luZzwvc3RyaW5nPgoJPGtleT5BcHBsaWNhdGlvbklkZW50aWZpZXJQcmVmaXg8L2tleT4KCTxhcnJheT4KCTxzdHJpbmc+UTZTSlVUNUs1RDwvc3RyaW5nPgoJPC9hcnJheT4KCTxrZXk+Q3JlYXRpb25EYXRlPC9rZXk+Cgk8ZGF0ZT4yMDI2LTAyLTE5VDA0OjA5OjQ4WjwvZGF0ZT4KCTxrZXk+UGxhdGZvcm08L2tleT4KCTxhcnJheT4KCQk8c3RyaW5nPmlPUzwvc3RyaW5nPgoJCTxzdHJpbmc+eHJPUzwvc3RyaW5nPgoJCTxzdHJpbmc+dmlzaW9uT1M8L3N0cmluZz4KCTwvYXJyYXk+Cgk8a2V5PklzWGNvZGVNYW5hZ2VkPC9rZXk+Cgk8ZmFsc2UvPgoJPGtleT5EZXZlbG9wZXJDZXJ0aWZpY2F0ZXM8L2tleT4KCTxhcnJheT4KCQk8ZGF0YT5NSUlGc0RDQ0JKaWdBd0lCQWdJUUtEMTRsK3JyVFc4cTdjMG1GY2RMWGpBTkJna3Foa2lHOXcwQkFRc0ZBREIxTVVRd1FnWURWUVFERER0QmNIQnNaU0JYYjNKc1pIZHBaR1VnUkdWMlpXeHZjR1Z5S""" # Truncated for brevity in thought, but I'll use the full one if needed.

# I'll just look at the XML part in the user's prompt.
# <key>application-identifier</key>
# <string>Q6SJUT5K5D.com.xl.MyXL.Giant-staging</string>

# My grep command:
# grep -aA1 'application-identifier' | grep string | sed 's/<[^>]*>//g' | sed 's/.*\.//g'

# Result of sed 's/.*\.//g' on "Q6SJUT5K5D.com.xl.MyXL.Giant-staging":
# "staging" (because it takes everything after the LAST dot)

# BUT the Bundle ID should be "com.xl.MyXL.Giant-staging" (or the whole thing).
# Usually zsign -b expects the Bundle ID.
# If I use "staging", it's WRONG.
