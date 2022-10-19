import { HvSimpleGrid } from '@hitachivantara/uikit-react-core'
import { projectData } from './dataValidation'
import UseGridView from './useGridView'


function ProjectsGridView() {
    return (
        <HvSimpleGrid cols={3} style={{ padding: "0%" }}>
            {projectData.map((e) => (<UseGridView data={e} />))}
        </HvSimpleGrid >
    )
}

export default ProjectsGridView