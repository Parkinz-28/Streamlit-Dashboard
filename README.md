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

```javascript
{
    REACT_APP_HASURA_ENDPOINT = "https://dev.hvdcgridstar.hitachienergy.com/dataservice/v1/graphql"
    REACT_APP_HASURA_ENDPOINT_WSS = "wss://dev.hvdcgridstar.hitachienergy.com/dataservice/v1/graphql"
    REACT_APP_NAME = "Gridstar"
    REACT_APP_MICROSOFT_GRAPH_API = "https://graph.microsoft.com/v1.0/users"
    REACT_APP_AD_AUTHORITY = "https://login.microsoftonline.com/8416d56b-2a83-476e-897c-e7f377eb158a"
    REACT_APP_AD_CLIENT_ID = "862a8f1a-fa6a-4f5c-9775-f1fee383b767"
    REACT_APP_AD_GRAPHQL_SCOPE = "api://dc6b7f8f-5a1e-43a8-a921-1df97f21824f/user_impersonation"
    REACT_APP_UTILITY_SERVICE = "https://dev.hvdcgridstar.hitachienergy.com/utilityservice"
    REACT_APP_UTILITY_SERVICE_SCOPE = "api://847872d6-7621-4f68-ad17-e70402c32a5e/user_impersonation"
    REACT_APP_PYUTILITY = "https://dev.hvdcgridstar.hitachienergy.com/pyutilityservice"
    REACT_APP_PYUTILITY_SCOPE = "api://b7bb4f7c-7984-4689-9024-be3d167675cc/user_impersonation"
    REACT_APP_REQUEST_ACCESS = "https://hitachienergy.ssmcloud.net/ECM/workflowmanagement/requesthome"
    REACT_APP_REPORT_ISSUE_URL = "https://dev.azure.com/PG-PGGI/GridStar-Dev/_workitems/create/Ticket?templateId=b3738f33-da6b-4c89-8a00-575d5e0dad2c&ownerId=124b17af-e758-4e2f-ae08-b077355d9c6c"
    REACT_APP_CHANGE_ACCESS_URL = "https://hitachienergy.ssmcloud.net/ECM/workflowmanagement/requesthome"
    REACT_APP_DOCUMENTATION_URL = "https://dev.azure.com/PG-PGGI/GridStar-Dev/_wiki/wikis/Wiki2/187/Welcome-to-HVDC-GridStar-Wiki2"
    REACT_APP_APP_INSIGHTS_CONNECTION_STRING = "InstrumentationKey=859496f6-b8ea-42df-92a8-bfc2012821e1;IngestionEndpoint=https://swedencentral-0.in.applicationinsights.azure.com/"
    REACT_APP_NEW_USER_ACCESS = "https://dev.azure.com/PG-PGGI/GridStar-Dev/_wiki/wikis/GridStar%20Wiki2/562/Getting-access"
}

Note: .env File changes should never be committed and pushed while raising PR. 

16. Once the application starts running it will show the sign in page, where you must authenticate yourself using, HE credentials. 

17. If you don’t have access for your HE id, you can request access with help of devops/security team. 

