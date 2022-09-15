export const BLOB_SAS_QUERY = gql`
    query ($fileName: String!, $containerName: String!){
        blob_sas(args: {containername: $containerName, filepath: $fileName}) {
            text
        }
    }
    `;

export const FILE_SAS_QUERY = gql`
    query ($filepath: String!, $sharename: String!){
        file_sas(args: {sharename: $sharename, filepath: $filepath}) {
            text
        }
    }
    `;