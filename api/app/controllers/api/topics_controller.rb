module Api
  class TopicsController < ApplicationController
    def index
      topics = @current_user.topics.search(params[:q]).order(:id).to_a
      return render json: topics if params[:q].blank?

      render json: topics.map { |t| t.as_json.merge("matched_note" => matched_notes[t.id]) }
    end

    def show
      render json: @current_user.topics.find(params[:id])
    end

    def create
      topic = @current_user.topics.new(topic_params)
      if topic.save
        render json: topic, status: :created
      else
        render json: { errors: topic.errors }, status: :unprocessable_content
      end
    end

    def update
      topic = @current_user.topics.find(params[:id])
      if topic.update(topic_params)
        render json: topic
      else
        render json: { errors: topic.errors }, status: :unprocessable_content
      end
    end

    def destroy
      @current_user.topics.find(params[:id]).destroy!
      head :no_content
    end

    private

    # First matching Note per Topic, so the UI can show why a Topic matched.
    def matched_notes
      @matched_notes ||= Note.search(params[:q]).where(topic_id: @current_user.topics.select(:id))
                             .order(:id).each_with_object({}) do |note, by_topic|
        by_topic[note.topic_id] ||= note.slice(:id, :question, :answer)
      end
    end

    def topic_params
      params.expect(topic: [ :title ])
    end
  end
end
