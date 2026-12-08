import { Link, useNavigate, useParams } from "react-router-dom";
import { ApiError } from "../api/client";
import { ShirtForm } from "../components/ShirtForm";
import { LoadingState } from "../components/ui/Spinner";
import { ErrorState } from "../components/ui/StateMessage";
import { useCreateShirt, useReplaceShirt, useShirt } from "../hooks/useShirts";
import { EMPTY_SHIRT_FORM, toShirtFormValues } from "../lib/shirt-form";
import type { ShirtInput } from "../types";

/** Used for both /shirts/new (create) and /shirts/:id/edit (edit, pre-filled). */
export default function ShirtFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const shirtQuery = useShirt(id);
  const createMutation = useCreateShirt();
  const replaceMutation = useReplaceShirt(id ?? "");
  const mutation = isEdit ? replaceMutation : createMutation;

  if (isEdit && shirtQuery.isPending) {
    return <LoadingState label="Loading shirt..." />;
  }

  if (isEdit && shirtQuery.isError) {
    const status = shirtQuery.error instanceof ApiError ? shirtQuery.error.status : 0;
    return (
      <ErrorState
        title={
          status === 404
            ? "Shirt not found"
            : status === 403
              ? "Access denied"
              : "Could not load this shirt"
        }
        description={
          status === 403 ? "You can only edit your own shirts." : shirtQuery.error.message
        }
        action={
          <Link to="/shirts" className="btn btn-primary">
            Back to my shirts
          </Link>
        }
      />
    );
  }

  const initialValues =
    isEdit && shirtQuery.data ? toShirtFormValues(shirtQuery.data) : EMPTY_SHIRT_FORM;
  const cancelTo = isEdit ? `/shirts/${id}` : "/shirts";

  function handleSubmit(input: ShirtInput) {
    mutation.mutate(input, {
      onSuccess: (shirt) => navigate(`/shirts/${shirt.id}`, { replace: isEdit }),
    });
  }

  return (
    <section className="page">
      <Link to={cancelTo} className="back-link">
        ← {isEdit ? "Back to shirt" : "Back to my shirts"}
      </Link>
      <div className="page-header">
        <div>
          <h1>{isEdit ? "Edit shirt" : "Add a shirt"}</h1>
          <p className="muted">
            {isEdit
              ? "Update the details of this listing."
              : "Fill in the details of the shirt you want to sell."}
          </p>
        </div>
      </div>

      <ShirtForm
        key={shirtQuery.data?.id ?? "new"}
        initialValues={initialValues}
        submitLabel={isEdit ? "Save changes" : "Create shirt"}
        isSubmitting={mutation.isPending}
        serverError={mutation.error instanceof ApiError ? mutation.error : null}
        onSubmit={handleSubmit}
        onCancel={() => navigate(cancelTo)}
      />
    </section>
  );
}
