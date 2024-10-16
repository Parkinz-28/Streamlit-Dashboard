# Introduction 
Gridstar webApp

# Getting Started

Install the following - 
1. VS Code 
2. Git 
3. Node js 

Steps to setup the code- 
1. Go to the azure devops https://dev.azure.com/PG-PGGI/GridStar-Dev
2. Click on Repos from the left side panel. 
3. Select GridStar.WebApp Repository and click on Clone Button on right side. 
![Alt text](src\assets\images\readme-clone.png)
4. Copy ssh url under command line in devops to clone using cli. 
5. Click on Clone in vs code, to clone into vs code 
![Alt text](src\assets\images\readme-clone2.png)
6. Cloning directly in VS Code: 
    - Select the folder to clone into and then press Select as a Repository Destination. 
7. Cloning using Command: 
    - Create a new folder in working directory 
    - Inside the folder open git bash 
    - Enter git clone clone_url (copied from azure devops)
8. Once cloning is done, checkout to dev/required branch using git checkout branch_name  (eg: git checkout dev / git checkout target_branch) through terminal (consider dev as default). 
9. For target branch creations, go to Azure devops -> Repos -> Branches -> Create branch 
10. Create branch using dev as parent . 
11. Run npm i/npm install to get all node modules 
12. Open this folder either manually from vscode or from cli with code  . from the project folder 
13. Run npm start to start the application to run in local 
14. Once the application runs without any issue, you can view the application in http://localhost:3000
15. To run application in local, we need to replace the .env file with below code: 

# Keeping the list of environment variables should be verified or added during deployment

![](envs\dev.env)

Note: .env File changes should never be committed and pushed while raising PR. 

16. Once the application starts running it will show the sign in page, where you must authenticate yourself using, HE credentials. 

17. If you don’t have access for your HE id, you can request access with help of devops/security team. 

