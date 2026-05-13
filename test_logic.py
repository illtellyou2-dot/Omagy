import re

# The user's base64 decoded XML (partial)
xml = """
<key>application-identifier</key>
<string>Q6SJUT5K5D.com.xl.MyXL.Giant-staging</string>
"""

# Current logic:
# sed 's/<[^>]*>//g' -> Q6SJUT5K5D.com.xl.MyXL.Giant-staging
# sed 's/.*\.//g' -> staging

# Better logic:
# 1. Get the string content
# 2. Strip the prefix (everything before the first dot)
content = "Q6SJUT5K5D.com.xl.MyXL.Giant-staging"
bundle_id = re.sub(r'^[A-Z0-9]*\.', '', content)
print(f"Bundle ID: {bundle_id}")
