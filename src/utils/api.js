import axios from "axios";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function reconstructTemple(file) {
  const isMockMode =
    String(import.meta.env.VITE_MOCK_MODE).toLowerCase() === "true";

  if (isMockMode) {
    await sleep(3000);
    return {
      before_url: "/mock/sample_before.ply",
      after_url: "/mock/sample_after.ply",
      metadata: {
        component_class: "Shikhara",
        before_points: 12400,
        after_points: 18750,
        confidence: 0.87,
      },
    };
  }

  const formData = new FormData();
  formData.append("file", file);

  try {
    const { data } = await axios.post(
      `${import.meta.env.VITE_API_URL}/reconstruct`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      },
    );

    return data;
  } catch (error) {
    if (error.code === "ERR_NETWORK") {
      throw new Error(
        "Network error: unable to reach the reconstruction server at the configured API URL.",
      );
    }

    if (error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }

    throw new Error(
      error.message || "Reconstruction request failed unexpectedly.",
    );
  }
}
