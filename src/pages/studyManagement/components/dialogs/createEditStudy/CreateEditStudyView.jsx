import {
    HvDialog,
    HvDialogTitle,
    HvDialogContent,
    HvTextArea,
    HvButton,
    HvLabel,
    HvPanel
} from "@hitachivantara/uikit-react-core";
import { Level2Alt } from "@hitachivantara/uikit-react-icons";
import { HvGrid } from "@hitachivantara/uikit-react-core";
import { TagsView } from "../../../../../components";
import { Controller } from "react-hook-form";
import useEditStudy from "./useEditStudy";


const CreateEditStudyView = () => {

    const { createStudyData, loading, error, data, onSubmit, listOfTags, setListOfTags, parseStatus, parseStatusMessage, onAddTag, onDeleteTag, schema, handleSubmit, control, setValue } = useEditStudy();


    return (
        <HvDialog open={true}>
            <HvDialogTitle customIcon={<Level2Alt />}>GridStar</HvDialogTitle>
            <HvPanel style={{ borderTop: "3px solid #F7F7F7 ", marginLeft: 20, marginRight: 20, marginBottom: 20 }}></HvPanel>
            <HvDialogContent>
                <form onSubmit={handleSubmit(onSubmit)} mode="onBlur">
                    <HvGrid container>
                        <HvGrid item xs={8} sm={8} md={8} lg={8} xl={8}>
                            <Controller
                                name="name"
                                control={control}
                                render={({ field: { name } }) => (
                                    <HvTextArea
                                        name={name}
                                        label="Name"
                                        status={parseStatus(name)}
                                        placeholder="Text"
                                        statusMessage={parseStatusMessage(name)}
                                        onChange={(evt, value) =>
                                            setValue(name, value, { shouldValidate: true })
                                        }
                                    />
                                )}
                            />
                        </HvGrid>
                        <HvGrid item xs={4} sm={4} md={4} lg={4} xl={4}>
                            <Controller
                                name="shortName"
                                control={control}
                                render={({ field: { name } }) => (
                                    <HvTextArea
                                        name={name}
                                        label="Short Name"
                                        placeholder="Text"
                                        status={parseStatus(name)}
                                        statusMessage={parseStatusMessage(name)}
                                        onChange={(evt, value) =>
                                            setValue(name, value, { shouldValidate: true })
                                        }
                                    />
                                )}
                            />
                        </HvGrid>
                        <HvGrid item xs={12} sm={12} md={12} lg={12} xl={12}>
                            <Controller
                                name="description"
                                control={control}
                                render={({ field: { name } }) => (
                                    <HvTextArea
                                        name={name}
                                        label="Description"
                                        placeholder="Enter Text"
                                        status={parseStatus(name)}
                                        statusMessage={parseStatusMessage(name)}
                                        rows={3}
                                        onChange={(evt, value) =>
                                            setValue(name, value, { shouldValidate: true })
                                        }
                                    />
                                )}
                            />
                        </HvGrid>
                    </ HvGrid >


                    <HvLabel label={"Tags"} style={{ display: 'block', marginTop: 20, marginBottom: 16 }} />
                    <TagsView listOfTags={listOfTags} onAddTagCallback={onAddTag} onDeleteTagCallback={onDeleteTag} />


                    <div style={{ borderTop: "3px solid #F7F7F7 ", marginTop: 20, marginBottom: 20 }}></div>
                    <div style={{ textAlign: 'right' }}>
                        <HvButton type="cancle" category="ghost" style={{ marginRight: 10 }}>
                            Cancle
                        </HvButton>
                        <HvButton type="submit" category="primary">
                            Submit
                        </HvButton>
                    </div>
                </form>
            </HvDialogContent>
        </HvDialog>
    );
};

export default CreateEditStudyView;
