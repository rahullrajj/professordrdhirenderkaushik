# Admin panel setup (ek baar)
1. github.com par account banayein, naya repository banayein aur is folder ki saari files upload karein (index.html sabse upar ho).
2. vercel.com par "Add New > Project" se wahi repository import karein. Framework: Other. Deploy.
3. GitHub > Settings > Developer settings > Fine-grained personal access tokens > Generate new token.
   Repository access: sirf yahi repository. Permissions: Contents = Read and write. Expiry rakhein.
4. Website ke address ke aage /admin.html likhein, username/repo aur token daal kar Login karein.
5. Badlav karein aur "Publish to website" dabayein. 1-2 minute mein site update ho jayegi.

Token password jaisa hai: kisi ko na bhejein. Leak ho to GitHub se delete karke naya banayein.
